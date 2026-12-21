extends Node2D

var game: Node2D
var ink := Color("795d68")
var alpha := 1.0
var font: Font = ThemeDB.fallback_font
var picture_kind := ""
var picture_value: Variant = ""
var picture_look: Dictionary = {}
var item_tint := -1


func color(hex: String) -> Color:
	var value := Color(hex)
	if item_tint >= 0 and value.a > 0.9 and value.s > 0.12 and (value.b > value.g * 1.05 or value.g > value.r * 1.08 or (value.r > value.g * 1.25 and value.b > value.g * 0.8)):
		var tint: Color = Color(game.DRESS_COLORS[item_tint])
		value = Color.from_hsv(tint.h, (value.s + tint.s) * 0.5, value.v, value.a)
	value.a *= alpha
	return value


func box(rect: Rect2, fill: String, radius: float = 8.0, edge: String = "") -> void:
	var style := StyleBoxFlat.new()
	style.bg_color = color(fill)
	style.set_corner_radius_all(int(radius))
	if not edge.is_empty():
		style.border_color = color(edge)
		style.set_border_width_all(2)
	draw_style_box(style, rect)


func circle(pos: Vector2, radius: float, fill: String) -> void:
	draw_circle(pos, radius, color(fill))


func line(a: Vector2, b: Vector2, hex: String, width: float = 2.0) -> void:
	draw_line(a, b, color(hex), width, true)


func poly(points: Array, hex: String) -> void:
	draw_colored_polygon(PackedVector2Array(points), color(hex))


func text(pos: Vector2, value: String, size: int, hex: String) -> void:
	draw_string(font, pos, value, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color(hex))


func ellipse(pos: Vector2, size: Vector2, hex: String) -> void:
	var points := PackedVector2Array()
	for i in range(36):
		var angle := TAU * i / 36.0
		points.append(pos + Vector2(cos(angle), sin(angle)) * size)
	draw_colored_polygon(points, color(hex))


func flower(pos: Vector2, hex: String, size: float = 5.0) -> void:
	for i in range(5):
		var angle := TAU * i / 5.0 - PI * 0.5
		circle(pos + Vector2(cos(angle), sin(angle)) * size * 0.65, size * 0.55, hex)
	circle(pos, size * 0.35, "f5cf75")


func _draw() -> void:
	if game == null:
		return
	alpha = 1.0
	if not picture_kind.is_empty():
		match picture_kind:
			"item":
				draw_item(game.item(str(picture_value), 0, 0, 0, int(picture_look.get("color", -1))))
			"princess":
				draw_princess(Vector2.ZERO, picture_look, 0)
			"pet":
				draw_pet(Vector2.ZERO, picture_look)
			"slot":
				if picture_look.empty:
					draw_ui_icon("house")
					line(Vector2(34, -24), Vector2(34, 0), "9ebaa4", 4)
					line(Vector2(22, -12), Vector2(46, -12), "9ebaa4", 4)
				else:
					draw_princess(Vector2(-22 if picture_look.pet.enabled else 0, 8), picture_look.outfit, 0)
					if picture_look.pet.enabled:
						draw_pet(Vector2(32, 8), picture_look.pet)
			"icon":
				draw_ui_icon(str(picture_value), picture_look)
		return
	box(Rect2(20, 112, 912, 604), "e0d9d6", 22)
	if game.room == "garden":
		draw_garden()
	elif game.room == "playground":
		draw_playground()
	else:
		draw_house()
	if game.mode == "decorate":
		draw_grid()
	# Rugs and small ground decorations sit beneath the princess and furniture.
	var sorted: Array = game.decorations[game.room].duplicate()
	sorted.sort_custom(func(a, b): return float(a.y) < float(b.y))
	for data in sorted:
		if not game.CATALOG[data.id].solid:
			draw_item(data)
	sorted.append({"id": "@player", "y": game.player_pos.y})
	if game.pet.enabled:
		sorted.append({"id": "@pet", "y": game.pet_pos.y})
	for guest in game.visitors:
		if guest.room == game.room:
			var depth: float = guest.seat.y + 0.5 if guest.activity in ["sitting", "drinking", "eating"] and guest.seat in game.decorations[game.room] else guest.pos.y
			if guest.activity == "bathing" and guest.target in game.decorations[game.room]:
				depth = guest.target.y + 0.5
			sorted.append({"id": "@guest", "y": depth, "guest": guest})
	sorted.sort_custom(func(a, b): return float(a.y) < float(b.y))
	for data in sorted:
		if data.id == "@player":
			draw_princess(game.player_pos)
		elif data.id == "@pet":
			draw_pet(game.pet_pos, game.pet, game.pet_walk_time if game.pet_moving else 0.0)
			if game.pet_love > 0:
				heart(game.pet_pos + Vector2(0, -82), 8, "ec9ebf")
		elif data.id == "@guest":
			var guest: Dictionary = data.guest
			draw_villager(guest)
			if guest.wave > 0:
				heart(game.guest_draw_position(guest) + Vector2(0, -87 + sin(guest.wave * 5) * 3), 9, "ef9cb9")
			elif game.player_pos.distance_to(game.guest_draw_position(guest)) < 110 or (game.mode == "villagers" and guest.profile == game.selected_villager):
				draw_pet_name(game.guest_draw_position(guest) + Vector2(0, -98), {"name": game.villager_profiles[guest.profile].name, "collar_color": guest.look.dress}, 12)
		elif game.CATALOG[data.id].solid:
			draw_item(data)
	if game.night and game.room == "garden":
		box(Rect2(24, 116, 904, 596), "#4944672e", 20)
		for data in sorted:
			if data.id in ["lantern", "campfire"]:
				var pos := Vector2(data.x, data.y - 13)
				ellipse(pos, Vector2(45, 43), "#ffe7a31a")
				ellipse(pos, Vector2(24, 22), "#ffe7a32e")
				circle(pos, 6, "fff1bd")
		draw_fireflies()
	if game.pet.enabled:
		draw_pet_name(game.pet_pos + Vector2(0, -88), game.pet, 12)
	draw_pet_name(game.player_pos + Vector2(0, -98), {"name": game.princess_name, "collar_color": game.outfit.dress}, 12)
	if game.mode == "decorate" and not game.selected.is_empty():
		var mouse: Vector2 = get_global_mouse_position()
		if Rect2(24, 116, 904, 596).has_point(mouse):
			var preview: Dictionary = game.preview_item()
			var valid: bool = game.can_place(preview)
			var rect: Rect2 = game.item_rect(preview)
			draw_rect(rect, Color("#89bd8860") if valid else Color("#da7a8860"))
			draw_rect(rect, Color("82ae82") if valid else Color("c56680"), false, 2)
			alpha = 0.65
			draw_item(preview)
			alpha = 1.0
	if game.mode == "dress":
		box(Rect2(58, 478, 156, 204), "fff7ee", 18, "e5ccd8")
		text(Vector2(72, 506), game.princess_name, 12, "a17f94")
		draw_set_transform(Vector2(136, 646), 0, Vector2.ONE * 2.0)
		draw_princess(Vector2.ZERO)
		draw_set_transform(Vector2.ZERO)
	if game.mode == "pet":
		box(Rect2(58, 448, 224, 234), "fff7ee", 18, "e5ccd8")
		draw_set_transform(Vector2(170, 612), 0, Vector2.ONE * 2.25)
		draw_pet(Vector2.ZERO, game.pet)
		draw_set_transform(Vector2.ZERO)
		draw_pet_name(Vector2(170, 648), game.pet, 18)
	if game.mode == "villagers":
		var profile: Dictionary = game.villager_profiles[game.selected_villager]
		box(Rect2(58, 448, 224, 234), "fff7ee", 18, "e5ccd8")
		draw_set_transform(Vector2(170, 642), 0, Vector2.ONE * 2.0)
		draw_princess(Vector2.ZERO, profile.look, 0)
		draw_set_transform(Vector2.ZERO)
		var width := font.get_string_size(profile.name, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x
		text(Vector2(170 - width * 0.5, 671), profile.name, 16, "805276")


func draw_garden() -> void:
	box(Rect2(24, 116, 904, 596), "afd1a6", 20)
	box(Rect2(40, 132, 872, 564), "bfd9ae", 16)
	# Deterministic grass details: drawing doesn't change the random seed or saved world.
	for i in range(155):
		var x := 58.0 + fmod(i * 117.7, 838.0)
		var y := 155.0 + fmod(i * 73.3, 519.0)
		line(Vector2(x - 3, y), Vector2(x, y - 4), "a7c79b", 1)
		line(Vector2(x, y - 4), Vector2(x + 3, y), "a7c79b", 1)
	box(Rect2(404, 365, 89, 296), "ecdabb", 28)
	box(Rect2(180, 485, 602, 65), "ecdabb", 30)
	box(Rect2(768, 488, 160, 60), "ecdabb", 12)
	for i in range(5):
		box(Rect2(782 + i * 29, 502 + (i % 2) * 12, 24, 15), "f5e7ce", 5)
	for y in [482, 552]:
		box(Rect2(875, y, 10, 26), "f6ebd9", 4)
		circle(Vector2(880, y), 7, "d9a7c3")
	box(Rect2(854, 438, 71, 36), "f8efdd", 7, "baa386")
	draw_set_transform(Vector2(874, 455), 0, Vector2.ONE * 0.43)
	draw_ui_icon("community")
	draw_set_transform(Vector2.ZERO)
	poly([Vector2(897, 447), Vector2(913, 456), Vector2(897, 465)], "a18aa7")
	for i in range(10):
		box(Rect2(418 + (i % 2) * 20, 406 + i * 23, 44, 15), "f5e7ce", 6)
	for i in range(11):
		ellipse(Vector2(213 + i * 48, 516 + sin(i * 2.0) * 10), Vector2(14, 7), "f5e7ce")
	# Pond with ripples and lily pads.
	box(Rect2(700, 148, 203, 190), "a1bd9a", 63)
	box(Rect2(711, 155, 180, 171), "8fc7cd", 57)
	box(Rect2(722, 166, 158, 145), "a7d7d9", 49)
	for i in range(6):
		var y := 188.0 + i * 21
		line(Vector2(751 + sin(i * 1.9) * 12, y), Vector2(820 + sin(i * 1.9) * 12, y), "cce8e2", 2)
	ellipse(Vector2(845, 262), Vector2(19, 10), "79aa84")
	flower(Vector2(845, 257), "f2b9cc", 8)
	ellipse(Vector2(748, 214), Vector2(13, 8), "79aa84")
	# Cottage: chunky shapes, soft shadow, and a scalloped rose roof.
	ellipse(Vector2(309, 377), Vector2(209, 23), "a6bf97")
	box(Rect2(136, 228, 340, 147), "fae8d3", 7, "cfa786")
	box(Rect2(149, 239, 314, 125), "fff1df", 5)
	box(Rect2(405, 171, 30, 66), "d6a995", 3)
	box(Rect2(402, 169, 36, 12), "f3d1bd", 3)
	poly([Vector2(112, 244), Vector2(195, 156), Vector2(416, 156), Vector2(499, 244)], "ab7584")
	poly([Vector2(122, 232), Vector2(200, 157), Vector2(411, 157), Vector2(488, 232)], "ce8fa1")
	for row in range(4):
		var start := 181 - row * 17
		var end := 433 + row * 17
		for x in range(start, end, 30):
			line(Vector2(x, 170 + row * 18), Vector2(x + 13, 180 + row * 18), "e5afbc", 2)
	box(Rect2(112, 232, 387, 14), "edb4bf", 5)
	for x in [173, 309]:
		box(Rect2(x, 269, 65, 59), "d9b09a", 16)
		box(Rect2(x + 5, 274, 55, 49), "a4cbd5", 13)
		line(Vector2(x + 32, 276), Vector2(x + 32, 324), "fff0da", 4)
		line(Vector2(x + 5, 299), Vector2(x + 59, 299), "fff0da", 4)
		box(Rect2(x - 5, 326, 75, 15), "b78976", 3)
		for i in range(5):
			flower(Vector2(x + i * 13 + 6, 326), "e8a4ba", 6)
	box(Rect2(410, 283, 63, 94), "c39285", 24)
	box(Rect2(417, 290, 49, 86), "d8afb0", 20)
	box(Rect2(426, 316, 30, 34), "e9cad0", 5)
	circle(Vector2(455, 354), 3, "bb8c50")
	box(Rect2(402, 374, 80, 12), "e6c9ac", 4)
	text(Vector2(239, 365), "PETAL COTTAGE", 12, "ad817e")
	# Low picket fence around the garden edge.
	for x in range(58, 900, 30):
		if x > 403 and x < 505:
			continue
		box(Rect2(x, 669, 9, 27), "f7edda", 3)
		poly([Vector2(x, 671), Vector2(x + 4.5, 665), Vector2(x + 9, 671)], "f7edda")
		line(Vector2(x, 681), Vector2(x + 30, 681), "f7edda", 4)
	for pos in [Vector2(73, 162), Vector2(637, 176), Vector2(852, 397), Vector2(850, 624), Vector2(322, 629)]:
		flower(pos, "fff1c9", 4)
		flower(pos + Vector2(11, 8), "f4c6d4", 3)
	box(Rect2(752, 578, 124, 44), "bda784", 6)
	box(Rect2(765, 588, 98, 24), "f8e9cf", 5)
	text(Vector2(781, 605), "BLOOM & BE", 11, "9f856d")
	line(Vector2(778, 622), Vector2(778, 642), "a88f71", 4)
	line(Vector2(852, 622), Vector2(852, 642), "a88f71", 4)


func draw_playground() -> void:
	box(Rect2(24, 116, 904, 596), "afd1a6", 20)
	box(Rect2(40, 132, 872, 564), "bfd9ae", 16)
	for i in range(120):
		var x := 58.0 + fmod(i * 117.7, 838.0)
		var y := 155.0 + fmod(i * 73.3, 519.0)
		line(Vector2(x - 3, y), Vector2(x, y - 4), "a7c79b", 1)
		line(Vector2(x, y - 4), Vector2(x + 3, y), "a7c79b", 1)
	# Sand patch and the gate path up into the community center above.
	box(Rect2(120, 420, 700, 230), "eed9b0", 18)
	box(Rect2(440, 132, 48, 80), "ecdabb", 10)
	box(Rect2(420, 132, 88, 22), "f8efdd", 7, "baa386")
	text(Vector2(434, 148), "UP", 11, "9f856d")
	for x in range(58, 900, 30):
		if x > 403 and x < 505:
			continue
		box(Rect2(x, 669, 9, 27), "f7edda", 3)
		poly([Vector2(x, 671), Vector2(x + 4.5, 665), Vector2(x + 9, 671)], "f7edda")
		line(Vector2(x, 681), Vector2(x + 30, 681), "f7edda", 4)
	box(Rect2(752, 578, 124, 44), "bda784", 6)
	box(Rect2(765, 588, 98, 24), "f8e9cf", 5)
	text(Vector2(771, 605), "PLAYGROUND", 11, "9f856d")
	line(Vector2(778, 622), Vector2(778, 642), "a88f71", 4)
	line(Vector2(852, 622), Vector2(852, 642), "a88f71", 4)


func draw_house() -> void:
	box(Rect2(24, 116, 904, 596), "cbb7c8", 20)
	var style: Dictionary = game.current_style()
	var shared: bool = game.room == "community"
	var wall: String = game.WALL_COLORS[int(style.wall)]
	var floor_color: Color = Color(game.FLOOR_COLORS[int(style.floor)])
	box(Rect2(70, 144, 810, 550), "a994a9", 12)
	box(Rect2(80, 144, 790, 91), wall, 8)
	for x in range(99, 870, 28):
		line(Vector2(x, 149), Vector2(x, 223), Color(wall).darkened(0.04).to_html(), 2)
		flower(Vector2(x + 9, 184), "ffffff55", 3)
	box(Rect2(88, 212, 780, 462), floor_color.to_html(), 3)
	for row in range(14):
		var y := 218.0 + row * 32
		line(Vector2(90, y + 29), Vector2(866, y + 29), floor_color.darkened(0.1).to_html(), 1)
		for column in range(6):
			var x := 94.0 + column * 144 + (72 if row % 2 else 0)
			if x < 865:
				line(Vector2(x, y), Vector2(x, y + 28), floor_color.darkened(0.1).to_html(), 1)
				line(Vector2(x + 12, y + 8), Vector2(minf(x + 84, 864), y + 8), floor_color.lightened(0.05).to_html(), 1)
	box(Rect2(84, 210, 788, 10), "fff0df", 2)
	box(Rect2(78, 218, 12, 455), "fff0df", 2)
	box(Rect2(866, 218, 12, 455), "fff0df", 2)
	box(Rect2(78, 669, 800, 14), "fff0df", 3)
	box(Rect2(417, 666, 94, 20), "cbb7c8", 4)
	box(Rect2(429, 654, 70, 22), "d0a89b", 6)
	text(Vector2(441, 669), "GARDEN", 10, "fff3e0")
	# Two windows and a little royal portrait.
	for x in [172, 665]:
		box(Rect2(x, 154, 98, 54), "fff0df", 12)
		box(Rect2(x + 7, 160, 84, 42), "b3d9df", 8)
		line(Vector2(x + 49, 160), Vector2(x + 49, 203), "fff0df", 4)
		line(Vector2(x + 8, 183), Vector2(x + 90, 183), "fff0df", 3)
		poly([Vector2(x, 156), Vector2(x + 27, 156), Vector2(x + 17, 198), Vector2(x, 207)], "dcaac0")
		poly([Vector2(x + 72, 156), Vector2(x + 98, 156), Vector2(x + 98, 207), Vector2(x + 80, 198)], "dcaac0")
	if shared:
		box(Rect2(318, 151, 294, 53), "92afa9", 7)
		box(Rect2(324, 157, 282, 41), "fff4df", 4)
		text(Vector2(350, 184), "COMMUNITY CENTER", 20, "7b7d95")
		for i in range(9):
			var x := 334 + i * 32
			poly([Vector2(x, 207), Vector2(x + 24, 207), Vector2(x + 12, 221)], ["d6a6bf", "b3accf", "a4c3b2", "e2c892"][i % 4])
	else:
		box(Rect2(421, 156, 86, 48), "c7a05f", 6)
		box(Rect2(427, 162, 74, 36), "f9e7ed", 3)
		poly([Vector2(446, 174), Vector2(453, 181), Vector2(464, 167), Vector2(475, 181), Vector2(482, 174), Vector2(478, 190), Vector2(450, 190)], "d5ae5e")
		circle(Vector2(464, 181), 3, "d17d9f")
		ellipse(Vector2(555, 189), Vector2(11, 11), "f5e2c9")
		line(Vector2(555, 189), Vector2(555, 181), "a89383", 2)
		line(Vector2(555, 189), Vector2(561, 189), "a89383", 2)


func draw_grid() -> void:
	var bounds: Rect2 = game.room_bounds()
	var grid_color := Color("#ffffff23")
	for x in range(int(bounds.position.x), int(bounds.end.x) + 1, 32):
		draw_line(Vector2(x, bounds.position.y), Vector2(x, bounds.end.y), grid_color)
	for y in range(int(bounds.position.y), int(bounds.end.y) + 1, 32):
		draw_line(Vector2(bounds.position.x, y), Vector2(bounds.end.x, y), grid_color)
	for doorway in game.protected_paths():
		draw_rect(doorway, Color("#fff1d528"))


func draw_item(data: Dictionary) -> void:
	draw_set_transform(Vector2(data.x, data.y), int(data.turn) * PI * 0.5)
	item_tint = int(data.get("color", -1))
	var id: String = data.id
	var play_time: float = game.game_animation(data) if id in game.GAME_ITEMS and picture_kind.is_empty() else 0.0
	if game.CATALOG[id].solid:
		var size: Vector2 = game.CATALOG[id].size
		ellipse(Vector2(3, size.y * 0.3), Vector2(size.x * 0.53, size.y * 0.3), "#685e6630")
	match id:
		"pingpong":
			for x in [-48, 48]:
				line(Vector2(x, 18), Vector2(x, 46), "9b9aa7", 5)
			box(Rect2(-66, -42, 132, 82), "8a9aa5", 5)
			box(Rect2(-62, -38, 124, 72), "88b5b0", 3)
			draw_rect(Rect2(-58, -34, 116, 64), color("e6f4e7"), false, 2)
			line(Vector2(-58, -2), Vector2(58, -2), "e6f4e7", 2)
			box(Rect2(-3, -45, 6, 81), "cedddd", 2)
			for y in range(-43, 36, 7):
				line(Vector2(-3, y), Vector2(3, y), "809caa", 1)
			circle(Vector2(-38, -16), 10, "d493b6")
			line(Vector2(-39, -8), Vector2(-46, 8), "c5a47f", 4)
			circle(Vector2(35, 11), 10, "b5a3cf")
			line(Vector2(35, 20), Vector2(44, 31), "c5a47f", 4)
			circle(Vector2(sin(play_time * 4) * 45, -16 + cos(play_time * 3) * 14), 4, "fff7e8")
		"pool_table":
			for x in [-53, 53]:
				line(Vector2(x, 13), Vector2(x, 47), "a18973", 7)
			box(Rect2(-74, -43, 148, 86), "a98c76", 12)
			box(Rect2(-65, -34, 130, 66), "85b5a3", 6)
			for x in [-64, 0, 64]:
				for y in [-32, 31]:
					circle(Vector2(x, y), 6, "6c6175")
			for i in range(6):
				var x := 15 + (i % 3) * 9
				var y := -10 + (i / 3) * 10
				circle(Vector2(x, y), 4, ["e9bc73", "c4a1cd", "d88ba9", "9dbbdb", "fff3dd", "6c6175"][i])
			circle(Vector2(-28 + sin(play_time * 2.2) * 25, 7 + sin(play_time * 1.3) * 15), 4, "fff8e9")
			line(Vector2(-48 + sin(play_time * 3) * 4, 23), Vector2(20, -23), "e6c597", 3)
		"pinball":
			for x in [-15, 15]:
				line(Vector2(x, 19), Vector2(x, 38), "a197ad", 4)
			box(Rect2(-26, -73, 52, 34), "927caa", 7)
			box(Rect2(-20, -68, 40, 23), "eed4e2", 4)
			text(Vector2(-17, -51), "PINBALL", 8, "967299")
			box(Rect2(-25, -42, 50, 65), "ad93bf", 5)
			box(Rect2(-20, -37, 40, 51), "e4d5f0", 4)
			for p in [Vector2(-9, -25), Vector2(10, -21), Vector2(0, -9)]:
				circle(p, 6, "d9a0b9")
				circle(p, 3, "f4d18e")
			line(Vector2(-13, 8), Vector2(-3, 11 - sin(play_time * 8) * 6), "e3b873", 4)
			line(Vector2(13, 8), Vector2(3, 11 - cos(play_time * 8) * 6), "e3b873", 4)
			star(Vector2(0, -55), 5, "f5d996")
			circle(Vector2(sin(play_time * 5) * 13, -15 + cos(play_time * 4) * 17), 3, "fff7e6")
		"drink_station":
			box(Rect2(-49, -12, 98, 36), "a5bec6", 6)
			box(Rect2(-52, -22, 104, 12), "ebd7bd", 4)
			for i in range(3):
				var x := -31 + i * 31
				box(Rect2(x - 9, -61, 18, 36), "cfdee3", 5)
				box(Rect2(x - 6, -55, 12, 25), ["dfb0c7", "eacb8a", "bba6da"][i], 3)
				line(Vector2(x, -30), Vector2(x, -23), "9aaaba", 3)
			for i in range(5):
				draw_cup(Vector2(-38 + i * 19, -4), i, 0.85)
			box(Rect2(-43, 15, 86, 7), "c6d9dc", 3)
		"snack_counter":
			box(Rect2(-56, -20, 112, 44), "b1beb8", 5)
			box(Rect2(-60, -28, 120, 12), "e8d5b9", 4)
			for x in [-38, -12, 14, 40]:
				box(Rect2(x - 5, -40, 10, 13), "deb1c5", 3)
				circle(Vector2(x, -40), 5, "fff1de")
			box(Rect2(-20, -9, 40, 20), "edf1df", 3)
			flower(Vector2(0, 1), "d8abc5", 6)
		"jukebox":
			box(Rect2(-25, -71, 50, 99), "bd9eb9", 24)
			box(Rect2(-19, -65, 38, 86), "e9c88e", 19)
			box(Rect2(-13, -56, 26, 43), "b5c8dc", 13)
			circle(Vector2(0, -32), 9, "f6ead4")
			circle(Vector2(0, -32), 4, "b599bd")
			box(Rect2(-15, -5, 30, 24), "a294a9", 6)
			for y in range(0, 18, 5):
				line(Vector2(-11, y), Vector2(11, y), "d6bfd6", 2)
		"bulletin":
			for x in [-28, 28]:
				line(Vector2(x, -6), Vector2(x, 21), "ae9277", 5)
			box(Rect2(-42, -60, 84, 55), "ae9277", 4)
			box(Rect2(-37, -55, 74, 45), "dec5a1", 3)
			for i in range(4):
				var x := -29 + (i % 2) * 33
				var y := -48 + (i / 2) * 20
				box(Rect2(x, y, 26, 17), ["f2e8cd", "d8e8dd", "e7d8ee", "f1d6dd"][i], 1)
				circle(Vector2(x + 13, y + 2), 2, "b291a7")
		"game_rug":
			box(Rect2(-64, -48, 128, 96), "bfaacf", 12)
			box(Rect2(-58, -42, 116, 84), "e6d8ed", 9)
			for x in [-25, 25]:
				box(Rect2(x - 15, -18, 30, 30), "fff0d6", 5)
				for p in [Vector2(x - 7, -11), Vector2(x + 7, 5), Vector2(x, -3)]:
					circle(p, 3, "b399bf")
		"dartboard":
			for x in [-17, 17]:
				line(Vector2(x, 20), Vector2(0, -39), "ac947a", 4)
			circle(Vector2(0, -32), 25, "a993b3")
			circle(Vector2(0, -32), 20, "dfcadf")
			circle(Vector2(0, -32), 13, "a9c1b6")
			circle(Vector2(0, -32), 6, "edc795")
			line(Vector2(7, -38), Vector2(19, -48), "ab7f9d", 3)
		"balloons":
			ellipse(Vector2(0, 15), Vector2(14, 7), "c2b392")
			for i in range(3):
				var p := Vector2(-17 + i * 17, -41 - (i % 2) * 20)
				line(Vector2(0, 13), p + Vector2(0, 13), "d1bea5", 1)
				ellipse(p, Vector2(13, 17), ["dca7c0", "b4a3d2", "9dc4b5"][i])
		"sofa":
			box(Rect2(-46, -30, 92, 49), "b97194", 10)
			box(Rect2(-40, -31, 80, 26), "d88fac", 10)
			box(Rect2(-37, -4, 74, 23), "edb2c7", 6)
			line(Vector2(0, -3), Vector2(0, 17), "d28eab", 2)
			box(Rect2(-49, -13, 14, 35), "d992b0", 6)
			box(Rect2(35, -13, 14, 35), "d992b0", 6)
			box(Rect2(-31, -18, 19, 20), "f9dace", 5)
			box(Rect2(13, -18, 19, 20), "bfa4ce", 5)
			line(Vector2(-37, 22), Vector2(-37, 28), "a87e60", 4)
			line(Vector2(37, 22), Vector2(37, 28), "a87e60", 4)
		"bed":
			box(Rect2(-42, -61, 84, 121), "b79165", 8)
			box(Rect2(-44, -64, 88, 22), "d1ad7a", 12)
			box(Rect2(-36, -45, 72, 99), "fff0de", 7)
			box(Rect2(-32, -39, 29, 22), "fffaf1", 6)
			box(Rect2(3, -39, 29, 22), "fffaf1", 6)
			box(Rect2(-36, -9, 72, 63), "bda7d5", 5)
			box(Rect2(-36, -9, 72, 15), "d8c7e6", 3)
			for pos in [Vector2(-16, 22), Vector2(17, 34), Vector2(-9, 46)]:
				flower(pos, "e8dcef", 5)
			circle(Vector2(0, -54), 4, "f5d78e")
		"table":
			circle(Vector2(0, 5), 33, "b88d72")
			circle(Vector2.ZERO, 32, "deb592")
			circle(Vector2.ZERO, 27, "efceb0")
			ellipse(Vector2(0, 3), Vector2(22, 15), "fcf0da")
			circle(Vector2(-9, 4), 5, "cfb6c8")
			circle(Vector2(-9, 3), 3, "a07663")
			circle(Vector2(12, 4), 5, "cfb6c8")
			circle(Vector2(12, 3), 3, "a07663")
			ellipse(Vector2(1, -7), Vector2(7, 8), "d8a4bb")
			circle(Vector2(1, -15), 3, "edd7df")
			line(Vector2(7, -8), Vector2(12, -5), "d8a4bb", 3)
		"chair":
			box(Rect2(-21, -26, 42, 46), "ae8569", 8)
			box(Rect2(-18, -27, 36, 23), "a997c3", 9)
			box(Rect2(-17, -4, 34, 23), "c2b0d6", 6)
			circle(Vector2(0, -17), 2, "e9daef")
			line(Vector2(-14, 20), Vector2(-14, 27), "ae8569", 3)
			line(Vector2(14, 20), Vector2(14, 27), "ae8569", 3)
		"shelf":
			box(Rect2(-42, -49, 84, 66), "ac856b", 5)
			box(Rect2(-36, -43, 72, 54), "80685d", 2)
			for row in range(2):
				for i in range(7):
					var hex: String = ["cba0b6", "a3bda8", "d8be85", "a9a5cc"][i % 4]
					box(Rect2(-31 + i * 9, -39 + row * 27, 7, 19 - (i % 3) * 2), hex, 1)
					line(Vector2(-30 + i * 9, -34 + row * 27), Vector2(-26 + i * 9, -34 + row * 27), "efdfc7", 1)
			box(Rect2(-40, -18, 80, 5), "c69d7b", 1)
			box(Rect2(-43, 10, 86, 8), "c69d7b", 2)
		"plant":
			poly([Vector2(-14, 0), Vector2(14, 0), Vector2(10, 22), Vector2(-10, 22)], "c78f7c")
			box(Rect2(-17, -3, 34, 9), "e3b199", 3)
			line(Vector2.ZERO, Vector2(0, -35), "719778", 3)
			for i in range(4):
				var side := 1 if i % 2 else -1
				ellipse(Vector2(side * 9, -9 - i * 8), Vector2(11, 6), "83ac84" if i % 2 else "98b991")
		"rug", "heart_rug", "star_rug", "cloud_rug":
			if id == "heart_rug":
				heart(Vector2(0, -8), 40, "d696b1")
				heart(Vector2(0, -8), 33, "f3cfdd")
			elif id == "star_rug":
				star(Vector2.ZERO, 43, "c0a4d5")
				star(Vector2.ZERO, 35, "f0debd")
			elif id == "cloud_rug":
				box(Rect2(-52, -8, 104, 28), "d7dcf0", 14)
				for i in range(4):
					circle(Vector2(-33 + i * 22, -8), 21 if i % 2 else 17, "e8edf9")
			else:
				ellipse(Vector2.ZERO, Vector2(56, 40), "c99aa9")
				ellipse(Vector2.ZERO, Vector2(51, 35), "edc5cf")
				ellipse(Vector2.ZERO, Vector2(44, 29), "dba8bb")
				ellipse(Vector2.ZERO, Vector2(39, 24), "edc5cf")
				flower(Vector2.ZERO, "f7e4dc", 16)
		"lamp":
			ellipse(Vector2(0, 12), Vector2(16, 8), "bca071")
			line(Vector2(0, 9), Vector2(0, -32), "bca071", 4)
			poly([Vector2(-13, -42), Vector2(13, -42), Vector2(22, -18), Vector2(-22, -18)], "f3dca4")
			line(Vector2(-22, -18), Vector2(22, -18), "d6b574", 3)
			circle(Vector2(0, -44), 3, "c5a16c")
		"flowers", "sunflowers", "lavender", "tulips", "daisies":
			ellipse(Vector2.ZERO, Vector2(32, 15), "96b889")
			for i in range(7):
				var pos := Vector2(-24 + i * 8, sin(i * 2.4) * 7)
				line(pos + Vector2(0, 6), pos - Vector2(0, 5), "6c9d78", 2)
				match id:
					"sunflowers":
						line(pos, pos - Vector2(0, 20), "6c9d78", 2)
						flower(pos - Vector2(0, 20), "f5cb66", 9)
						circle(pos - Vector2(0, 20), 4, "986e51")
					"lavender":
						for j in range(4):
							ellipse(pos - Vector2(0, 5 + j * 4), Vector2(3, 3), "b196cf")
					"tulips":
						poly([pos + Vector2(-5, -14), pos + Vector2(-3, -8), pos + Vector2(0, -14), pos + Vector2(3, -8), pos + Vector2(5, -14), pos + Vector2(4, -3), pos + Vector2(-4, -3)], "ed9abb")
					"daisies":
						flower(pos - Vector2(0, 5), "fff8e8", 7)
					_:
						flower(pos - Vector2(0, 5), ["f0a8c1", "fff1ce", "c0a4d7"][i % 3], 6)
		"tree", "appletree", "pinetree", "palm":
			box(Rect2(-7, -18, 14, 45), "ae8d72", 4)
			line(Vector2(0, 0), Vector2(-18, -23), "ae8d72", 6)
			line(Vector2(0, -5), Vector2(19, -31), "ae8d72", 6)
			if id == "pinetree":
				for i in range(3):
					poly([Vector2(0, -92 + i * 23), Vector2(-22 - i * 9, -49 + i * 23), Vector2(22 + i * 9, -49 + i * 23)], "7ea38c" if i % 2 else "94b39b")
			elif id == "palm":
				for side in [-1, 1]:
					for i in range(3):
						poly([Vector2(0, -67), Vector2(side * (44 - i * 8), -78 + i * 18), Vector2(side * (30 - i * 5), -54 + i * 17)], "7bac89" if i % 2 else "96bc8c")
				circle(Vector2(-6, -53), 6, "b18b65")
				circle(Vector2(6, -50), 6, "b18b65")
			else:
				circle(Vector2(-22, -40), 25, "89ad87" if id == "appletree" else "ce9fb5")
				circle(Vector2(20, -44), 28, "9dbb92" if id == "appletree" else "dfa7bd")
				circle(Vector2(-4, -62), 30, "b0c99c" if id == "appletree" else "e8b7cb")
				circle(Vector2(0, -36), 28, "9dbb92" if id == "appletree" else "e6b0c6")
				for pos in [Vector2(-21, -50), Vector2(8, -68), Vector2(28, -38), Vector2(-4, -29)]:
					if id == "appletree":
						circle(pos, 6, "e59191")
						line(pos - Vector2(0, 5), pos - Vector2(0, 9), "8d785f", 2)
					else:
						flower(pos, "fbe1e4", 6)
		"bench":
			box(Rect2(-47, -25, 94, 24), "b49475", 5)
			line(Vector2(-44, -18), Vector2(44, -18), "e2c8a4", 6)
			line(Vector2(-44, -8), Vector2(44, -8), "e2c8a4", 6)
			box(Rect2(-48, 0, 96, 20), "d6b593", 4)
			line(Vector2(-44, 9), Vector2(44, 9), "b49475", 2)
			line(Vector2(-35, 18), Vector2(-35, 27), "8a7c6d", 4)
			line(Vector2(35, 18), Vector2(35, 27), "8a7c6d", 4)
		"fountain":
			ellipse(Vector2(0, 11), Vector2(41, 30), "a699ae")
			ellipse(Vector2(0, 4), Vector2(39, 28), "d4cbd5")
			ellipse(Vector2(0, 2), Vector2(31, 21), "99cbd2")
			ellipse(Vector2(0, 2), Vector2(24, 15), "b9e0e0")
			box(Rect2(-7, -31, 14, 35), "b1a4bc", 4)
			ellipse(Vector2(0, -25), Vector2(22, 11), "e1d8df")
			ellipse(Vector2(0, -28), Vector2(17, 7), "a8d3d8")
			line(Vector2(0, -29), Vector2(0, -46), "d5eef0", 3)
			circle(Vector2(0, -48), 4, "e4f5ed")
			line(Vector2(-16, -26), Vector2(-20, 0), "d5eef0", 2)
			line(Vector2(16, -26), Vector2(20, 0), "d5eef0", 2)
		"lantern":
			ellipse(Vector2(0, 12), Vector2(11, 6), "8e7e7e")
			line(Vector2(0, 12), Vector2(0, -29), "8e7e7e", 4)
			box(Rect2(-11, -39, 22, 23), "b19779", 4)
			box(Rect2(-7, -35, 14, 16), "ffe4a5", 3)
			poly([Vector2(-14, -39), Vector2(0, -49), Vector2(14, -39)], "8e7e7e")
			circle(Vector2(0, -49), 2, "8e7e7e")
		"mushrooms":
			for i in range(3):
				var pos := Vector2(-16 + i * 16, 5 if i % 2 else 0)
				box(Rect2(pos - Vector2(3, 4), Vector2(6, 13)), "f4e6d3", 3)
				ellipse(pos - Vector2(0, 5), Vector2(11, 8), "ca8c9a" if i % 2 else "be8faa")
				circle(pos - Vector2(4, 8), 2, "f9e7dc")
				circle(pos + Vector2(4, -4), 2, "f9e7dc")
		"hedge":
			circle(Vector2(-13, -8), 21, "769c7c")
			circle(Vector2(13, -8), 21, "769c7c")
			poly([Vector2(-30, -2), Vector2(30, -2), Vector2(0, 28)], "769c7c")
			circle(Vector2(-12, -10), 17, "8cb08a")
			circle(Vector2(12, -10), 17, "8cb08a")
			poly([Vector2(-26, -4), Vector2(26, -4), Vector2(0, 21)], "8cb08a")
			flower(Vector2(-13, -7), "f1d7d9", 4)
			flower(Vector2(10, 4), "f1d7d9", 4)
		"stones":
			for i in range(3):
				var pos := Vector2(-22 + i * 22, 3 if i % 2 else -3)
				ellipse(pos, Vector2(11, 9), "b3b5ad")
				ellipse(pos - Vector2(0, 2), Vector2(10, 7), "d8d6c7")
		"vanity", "styling_station":
			box(Rect2(-42, -10, 84, 32), "d7a5ba", 6)
			box(Rect2(-37, -5, 74, 10), "f1cfda", 4)
			ellipse(Vector2(0, -37), Vector2(25, 31), "d7b47c")
			ellipse(Vector2(0, -37), Vector2(20, 26), "c4e3e7")
			line(Vector2(-10, -45), Vector2(8, -60), "eff9f5", 3)
			for x in [-24, 24]:
				circle(Vector2(x, 13), 2, "b58a64")
				line(Vector2(x, 22), Vector2(x, 30), "b58a64", 4)
			circle(Vector2(26, -9), 5, "bca5d3")
			if id == "styling_station":
				for i in range(3):
					circle(Vector2(-18 + i * 18, 10), 6, ["e5baa0", "c68b65", "956246"][i])
					circle(Vector2(-20 + i * 18, 9), 1, "795b72")
					circle(Vector2(-16 + i * 18, 9), 1, "795b72")
		"wardrobe":
			box(Rect2(-41, -65, 82, 88), "c59bad", 8)
			for x in [-34, 3]:
				box(Rect2(x, -57, 31, 71), "edc6d2", 6)
				line(Vector2(x + 7, -50), Vector2(x + 24, -50), "d7a7bb", 2)
			circle(Vector2(-7, -13), 3, "c1a064")
			circle(Vector2(7, -13), 3, "c1a064")
			poly([Vector2(-11, -36), Vector2(0, -45), Vector2(11, -36)], "d5b16d")
		"desk", "dining_table":
			var width := 54 if id == "dining_table" else 46
			for x in [-width + 8, width - 8]:
				line(Vector2(x, 0), Vector2(x, 30), "ac8466", 5)
			box(Rect2(-width, -26, width * 2, 48), "d3ad85", 8)
			box(Rect2(-width + 4, -23, width * 2 - 8, 39), "eed2ab", 6)
			if id == "desk":
				box(Rect2(-18, -16, 31, 25), "fff4de", 2)
				for i in range(3):
					line(Vector2(-13, -10 + i * 5), Vector2(5, -10 + i * 5), "c6b3aa", 1)
				line(Vector2(19, 3), Vector2(30, -20), "90728f", 3)
			else:
				for x in [-30, 30]:
					circle(Vector2(x, -3), 13, "fff2e1")
					circle(Vector2(x, -3), 9, "dbc7d6")
					line(Vector2(x - 18, -12), Vector2(x - 18, 9), "a89b92", 2)
				flower(Vector2(0, -8), "e4a5c0", 8)
		"piano":
			box(Rect2(-48, -48, 96, 70), "8c778f", 6)
			box(Rect2(-41, -42, 82, 29), "ad94b4", 4)
			box(Rect2(-45, -9, 90, 23), "fff2df", 2)
			for i in range(12):
				line(Vector2(-43 + i * 7.5, -7), Vector2(-43 + i * 7.5, 12), "b0a2a1", 1)
				if i % 3 != 0:
					box(Rect2(-40 + i * 7.5, -9, 4, 13), "65586e", 1)
			box(Rect2(-15, -37, 30, 20), "fff4df", 2)
			text(Vector2(-10, -21), "♪", 16, "8c778f")
		"fireplace":
			box(Rect2(-41, -50, 82, 74), "d4b8ad", 5)
			box(Rect2(-28, -28, 56, 48), "87747a", 20)
			for i in range(3):
				poly([Vector2(-23 + i * 13, 15), Vector2(-13 + i * 13, -18 - (i % 2) * 9), Vector2(-3 + i * 13, 15)], "e8ab6b")
			box(Rect2(-45, -53, 90, 10), "edcfc0", 3)
			flower(Vector2(24, -59), "dea2bd", 7)
		"aquarium":
			box(Rect2(-42, -43, 84, 59), "b48fa3", 5)
			box(Rect2(-36, -37, 72, 44), "a2d9df", 3)
			box(Rect2(-36, 0, 72, 8), "e3d8ad", 2)
			for x in [-27, 24]:
				line(Vector2(x, 1), Vector2(x + 3, -16), "74ad95", 4)
			for pos in [Vector2(-13, -23), Vector2(17, -14)]:
				ellipse(pos, Vector2(9, 5), "efb176")
				poly([pos + Vector2(-6, 0), pos + Vector2(-15, -6), pos + Vector2(-15, 6)], "efb176")
				circle(pos + Vector2(5, -1), 1, "6b6179")
			for i in range(3):
				circle(Vector2(27, -20 - i * 6), 2, "e5f4ed")
		"toybox":
			box(Rect2(-32, -19, 64, 39), "b399c6", 7)
			box(Rect2(-35, -25, 70, 12), "d1bae0", 5)
			star(Vector2(0, 1), 11, "f1d38f")
			circle(Vector2(-17, -29), 9, "e8b0b4")
			box(Rect2(8, -39, 16, 15), "a1bba7", 3)
		"teddy":
			circle(Vector2(-12, -31), 7, "bf9b7d")
			circle(Vector2(12, -31), 7, "bf9b7d")
			ellipse(Vector2(0, 1), Vector2(17, 19), "d7b795")
			circle(Vector2(0, -22), 18, "d7b795")
			ellipse(Vector2(0, -15), Vector2(9, 6), "f0d9b9")
			for side in [-1, 1]:
				circle(Vector2(side * 7, -24), 2, "765f57")
				circle(Vector2(side * 16, -1), 7, "bf9b7d")
				circle(Vector2(side * 11, 15), 8, "bf9b7d")
			circle(Vector2(0, -17), 3, "765f57")
			heart(Vector2(0, -1), 8, "d990ac")
		"catbed":
			ellipse(Vector2(0, 7), Vector2(32, 22), "ba97ba")
			ellipse(Vector2(0, 4), Vector2(27, 17), "eed4dd")
			ellipse(Vector2(5, -2), Vector2(18, 11), "dcb98e")
			circle(Vector2(-11, -7), 10, "dcb98e")
			poly([Vector2(-20, -8), Vector2(-18, -22), Vector2(-9, -14)], "dcb98e")
			poly([Vector2(-11, -14), Vector2(-2, -22), Vector2(-1, -7)], "dcb98e")
			line(Vector2(-17, -7), Vector2(-13, -5), "8c7265", 1)
			line(Vector2(-8, -5), Vector2(-4, -7), "8c7265", 1)
			circle(Vector2(-10, -2), 2, "be8b91")
		"stool":
			for x in [-13, 13]:
				line(Vector2(x, 0), Vector2(x, 21), "a68c6e", 4)
			ellipse(Vector2(0, -3), Vector2(21, 17), "a68c6e")
			ellipse(Vector2(0, -7), Vector2(20, 14), "9bbcb9")
			circle(Vector2.ZERO, 2, "dce7d9")
		"cupcake_cart", "icecream_cart":
			for x in [-28, 28]:
				circle(Vector2(x, 23), 9, "a88c99")
				circle(Vector2(x, 23), 4, "efcbbd")
			box(Rect2(-40, -15, 80, 33), "dd9fb7", 5)
			box(Rect2(-44, -20, 88, 9), "f2ced8", 3)
			for i in range(4):
				var x := -27 + i * 18
				if id == "icecream_cart":
					draw_icecream(Vector2(x, -28), i, 0.8)
				else:
					poly([Vector2(x - 6, -20), Vector2(x + 6, -20), Vector2(x + 4, -11), Vector2(x - 4, -11)], "bf9cb4")
					circle(Vector2(x, -24), 7, "fff0d8" if i % 2 else "dabade")
					circle(Vector2(x, -31), 2, "e69baf")
		"mirror":
			ellipse(Vector2.ZERO, Vector2(21, 9), "b59a74")
			line(Vector2(0, 0), Vector2(0, -35), "b59a74", 5)
			ellipse(Vector2(0, -39), Vector2(23, 34), "d6b982")
			ellipse(Vector2(0, -39), Vector2(18, 28), "bedde3")
			line(Vector2(-10, -43), Vector2(6, -58), "eff9f2", 3)
		"easel":
			for side in [-1, 1]:
				line(Vector2(side * 22, 23), Vector2(0, -68), "b89a77", 5)
			box(Rect2(-26, -57, 52, 53), "b89a77", 2)
			box(Rect2(-22, -53, 44, 45), "e9efdf", 1)
			circle(Vector2(10, -43), 6, "f2d394")
			poly([Vector2(-22, -10), Vector2(-9, -36), Vector2(7, -14), Vector2(17, -29), Vector2(22, -10)], "95b6a4")
			line(Vector2(-28, 0), Vector2(28, 0), "b89a77", 5)
		"harp":
			line(Vector2(-23, 21), Vector2(23, 21), "c0a16b", 5)
			line(Vector2(-18, 21), Vector2(-18, -61), "d9bb7c", 7)
			line(Vector2(18, 21), Vector2(19, -44), "d9bb7c", 5)
			line(Vector2(-18, -61), Vector2(19, -44), "d9bb7c", 7)
			for i in range(6):
				line(Vector2(-12 + i * 5, -56 + i * 2), Vector2(-12 + i * 5, 18), "eddbb4", 1)
		"globe":
			ellipse(Vector2(0, 12), Vector2(18, 8), "b19877")
			line(Vector2(0, 12), Vector2(0, -18), "b19877", 4)
			circle(Vector2(0, -24), 22, "a3cbdc")
			poly([Vector2(-14, -36), Vector2(-2, -41), Vector2(2, -32), Vector2(-8, -22), Vector2(-11, -14)], "95b79c")
			poly([Vector2(6, -25), Vector2(19, -22), Vector2(10, -7), Vector2(4, -13)], "95b79c")
			draw_arc(Vector2(0, -24), 25, -PI * 0.6, PI * 0.6, 20, color("c6ab7f"), 3, true)
		"basket":
			draw_arc(Vector2(0, -9), 18, PI, TAU, 16, color("b19a76"), 4, true)
			box(Rect2(-24, -6, 48, 28), "ceb38b", 7)
			for i in range(4):
				line(Vector2(-21, 1 + i * 5), Vector2(21, 1 + i * 5), "ae9875", 1)
			for i in range(3):
				circle(Vector2(-13 + i * 13, -6), 9, ["c49abb", "a0bdb6", "e6c89b"][i])
		"bathtub":
			for x in [-36, 36]:
				circle(Vector2(x, 23), 7, "c4a776")
			ellipse(Vector2(0, 0), Vector2(56, 30), "d3c1d2")
			ellipse(Vector2(0, -7), Vector2(53, 26), "fff4e9")
			ellipse(Vector2(0, -8), Vector2(44, 18), "b8dce5")
			for pos in [Vector2(-20, -12), Vector2(5, -19), Vector2(24, -9), Vector2(-8, -1)]:
				circle(pos, 8, "e8f3f4")
			line(Vector2(-41, -18), Vector2(-41, -39), "bfa576", 4)
			line(Vector2(-41, -39), Vector2(-30, -39), "bfa576", 4)
		"screen":
			for i in range(3):
				box(Rect2(-48 + i * 32, -61, 31, 81), "bda072", 4)
				box(Rect2(-44 + i * 32, -56, 23, 68), "bca9d2", 3)
				flower(Vector2(-32 + i * 32, -20), "e5d2e9", 7)
		"crystal":
			for i in range(3):
				var x := -15 + i * 15
				var top := -25 - (i % 2) * 20
				poly([Vector2(x - 10, 16), Vector2(x - 10, top), Vector2(x, top - 10), Vector2(x + 10, top), Vector2(x + 10, 16)], "b6a0d3")
				poly([Vector2(x, 16), Vector2(x, top - 10), Vector2(x + 10, top), Vector2(x + 10, 16)], "d9c8ea")
		"chandelier":
			ellipse(Vector2(0, 17), Vector2(20, 8), "c5a779")
			line(Vector2(0, 13), Vector2(0, -51), "c5a779", 4)
			line(Vector2(-20, -26), Vector2(20, -26), "c5a779", 4)
			for x in [-20, 0, 20]:
				box(Rect2(x - 4, -48 - (8 if x == 0 else 0), 8, 24), "f6e0b4", 2)
				ellipse(Vector2(x, -54 - (8 if x == 0 else 0)), Vector2(3, 6), "efbc7e")
		"slide":
			for x in [-30, 30]:
				line(Vector2(x, 28), Vector2(x, -38), "c0a16b", 5)
			poly([Vector2(-48, -38), Vector2(48, -38), Vector2(48, -28), Vector2(-48, -28)], "d991b8")
			poly([Vector2(-48, -28), Vector2(48, -28), Vector2(30, 30), Vector2(-20, 30)], ["e9a2c4", "b4a3d2", "a3c3ad"][0])
			poly([Vector2(-48, -28), Vector2(48, -28), Vector2(30, 30), Vector2(-20, 30)], "d991b8")
			line(Vector2(-48, -28), Vector2(-20, 30), "e9a2c4", 8)
			line(Vector2(48, -28), Vector2(30, 30), "b4a3d2", 8)
			poly([Vector2(-48, -38), Vector2(48, -38), Vector2(48, -28), Vector2(-48, -28)], "f2c9d9")
			circle(Vector2(-30, 28), 5, "9c8a7a")
			circle(Vector2(30, 28), 5, "9c8a7a")
		"seesaw":
			poly([Vector2(-46, 12), Vector2(46, 12), Vector2(38, 22), Vector2(-38, 22)], ["d991b8", "b4a3d2"][0])
			line(Vector2(-46, 16), Vector2(46, 16), "c78fa9", 4)
			line(Vector2(0, 22), Vector2(0, -8), "b39877", 6)
			poly([Vector2(-8, -8), Vector2(8, -8), Vector2(0, 22)], "d9bb7c")
			for x in [-44, 44]:
				box(Rect2(x - 12, -2, 24, 10), "f2c9d9", 3)
			circle(Vector2(-44, -12), 5, "f2c9d9")
			circle(Vector2(44, -12), 5, "f2c9d9")
		"merry_go_round":
			ellipse(Vector2(0, 18), Vector2(48, 20), "b8a9c2")
			ellipse(Vector2(0, 12), Vector2(44, 17), "e8d3ea")
			for i in range(4):
				var angle := i * PI * 0.5 + 0.4
				line(Vector2(cos(angle) * 30, 8), Vector2(cos(angle) * 38, -22), "c0a16b", 4)
				box(Rect2(Vector2(cos(angle) * 38 - 9, -28), Vector2(18, 12)), ["d991b8", "b4a3d2", "a3c3ad", "e9c97f"][i], 3)
			circle(Vector2(0, -18), 9, "e9c97f")
			line(Vector2(0, 18), Vector2(0, -18), "c0a16b", 5)
		"sandbox":
			box(Rect2(-56, -30, 112, 60), "c4a882", 8)
			box(Rect2(-50, -24, 100, 48), "f0dfb8", 5)
			for i in range(5):
				circle(Vector2(-32 + i * 16, -8 + (i % 2) * 12), 4, ["d991b8", "b4a3d2", "a3c3ad", "e9c97f", "f2c9d9"][i])
			poly([Vector2(-20, 20), Vector2(-8, 2), Vector2(4, 20)], "d7b176")
			poly([Vector2(8, 20), Vector2(20, 2), Vector2(32, 20)], "d7b176")
		"swing":
			var offset: Vector2 = game.swing_offset(data) if picture_kind.is_empty() else Vector2.ZERO
			for side in [-1, 1]:
				line(Vector2(side * 49, 29), Vector2(side * 40, -78), "b49b7c", 6)
				line(Vector2(side * 32, -77), Vector2(side * 32, 9) + offset, "ecdfc4", 3)
			line(Vector2(-49, -79), Vector2(49, -79), "c4aa86", 7)
			box(Rect2(Vector2(-40, -1) + offset, Vector2(80, 18)), "c7a2b9", 5)
			for x in [-34, 0, 34]:
				flower(Vector2(x, -80), "e4b6cc", 7)
		"gazebo", "arch":
			for x in [-45, 45]:
				box(Rect2(x - 5, -63, 10, 105), "f5e8d7", 3)
			if id == "gazebo":
				poly([Vector2(-60, -60), Vector2(0, -96), Vector2(60, -60)], "c9a1c0")
				box(Rect2(-56, -61, 112, 11), "e3c0d5", 3)
				ellipse(Vector2(0, 34), Vector2(57, 16), "ede0cf")
			else:
				draw_arc(Vector2(0, -55), 45, PI, TAU, 22, color("f5e8d7"), 10, true)
				for i in range(9):
					var angle := PI + i * PI / 8.0
					flower(Vector2(cos(angle) * 45, -55 + sin(angle) * 40), "e4acc3", 7)
		"birdbath":
			ellipse(Vector2(0, 17), Vector2(20, 9), "b6a9bd")
			box(Rect2(-6, -22, 12, 39), "c8bdcd", 4)
			ellipse(Vector2(0, -25), Vector2(27, 12), "ded3dc")
			ellipse(Vector2(0, -28), Vector2(21, 7), "b3d7df")
			ellipse(Vector2(14, -37), Vector2(8, 5), "a78fbd")
			circle(Vector2(19, -43), 4, "a78fbd")
			poly([Vector2(22, -43), Vector2(28, -41), Vector2(22, -40)], "dfbb7a")
		"birdhouse":
			line(Vector2(0, 18), Vector2(0, -33), "b79875", 5)
			box(Rect2(-19, -51, 38, 32), "e6c19c", 4)
			poly([Vector2(-26, -49), Vector2(0, -69), Vector2(26, -49)], "c391ae")
			circle(Vector2(0, -36), 7, "967b73")
			line(Vector2(-8, -22), Vector2(8, -22), "b79875", 3)
		"rosebush":
			for pos in [Vector2(-15, 0), Vector2(15, 0), Vector2(0, -18)]:
				circle(pos, 22, "8fad88")
				flower(pos - Vector2(0, 4), "df9ebc", 11)
		"wishingwell":
			ellipse(Vector2(0, 14), Vector2(40, 24), "b4a6b6")
			box(Rect2(-40, -5, 80, 23), "cbbdce", 4)
			ellipse(Vector2(0, -6), Vector2(40, 19), "e0d1dc")
			ellipse(Vector2(0, -7), Vector2(30, 12), "8eabbc")
			for x in [-31, 31]:
				line(Vector2(x, 4), Vector2(x, -57), "b59478", 5)
			poly([Vector2(-45, -52), Vector2(0, -79), Vector2(45, -52)], "c299b8")
			line(Vector2(-31, -32), Vector2(31, -32), "b59478", 4)
			line(Vector2(0, -32), Vector2(0, -6), "f0dfbd", 2)
		"picnic":
			box(Rect2(-55, -39, 110, 78), "f1d8c9", 5)
			for x in range(-50, 50, 18):
				for y in range(-34, 34, 18):
					if (x + y) % 36 == 0:
						box(Rect2(x, y, 16, 16), "d8a4b2", 1)
			for x in [-22, 24]:
				circle(Vector2(x, 0), 14, "fff1dc")
				circle(Vector2(x, 0), 8, "e8be88")
			box(Rect2(-9, -29, 18, 18), "bc9a79", 4)
		"beehive":
			for i in range(4):
				ellipse(Vector2(0, -25 + i * 10), Vector2(13 + i * 4, 9), "e4c389" if i % 2 else "d3b077")
			circle(Vector2(0, 3), 6, "9d855f")
			ellipse(Vector2(23, -30), Vector2(7, 4), "f2d28d")
			line(Vector2(23, -33), Vector2(23, -26), "9c815d", 2)
			circle(Vector2(20, -36), 4, "e8f0e4")
			circle(Vector2(26, -36), 4, "e8f0e4")
		"mailbox":
			line(Vector2(0, 19), Vector2(0, -32), "b29877", 5)
			box(Rect2(-23, -46, 46, 30), "a7bbc8", 10)
			box(Rect2(-16, -42, 26, 21), "c9dce1", 5)
			line(Vector2(-9, -32), Vector2(4, -32), "8a9fa9", 2)
			line(Vector2(17, -34), Vector2(17, -55), "bb96ad", 3)
			box(Rect2(17, -56, 13, 9), "dc9ab4", 1)
		"flags":
			for x in [-52, 52]:
				line(Vector2(x, 17), Vector2(x, -46), "b79a7b", 4)
			for i in range(6):
				var x := -49 + i * 17
				var y := -41 + sin(i * PI / 5) * 8
				poly([Vector2(x, y), Vector2(x + 15, y + 1), Vector2(x + 7, y + 19)], ["dca4c0", "b2a7d4", "a3c3ad"][i % 3])
			line(Vector2(-52, -44), Vector2(52, -44), "e8dbc4", 2)
		"tent":
			poly([Vector2(-48, 32), Vector2(0, -63), Vector2(48, 32)], "b6a3d1")
			poly([Vector2(-26, 32), Vector2(0, -29), Vector2(26, 32)], "76678e")
			poly([Vector2(-24, 29), Vector2(0, -29), Vector2(-7, 29)], "d7c4e4")
			line(Vector2(0, -67), Vector2(0, -86), "b79a76", 3)
			poly([Vector2(0, -86), Vector2(21, -79), Vector2(0, -72)], "efc8a7")
			star(Vector2(23, -3), 7, "f4dcaa")
		"fairydoor":
			box(Rect2(-24, -45, 48, 64), "aa9787", 22)
			box(Rect2(-18, -40, 36, 58), "baa5cd", 18)
			circle(Vector2(0, -25), 7, "f5dfb3")
			circle(Vector2(11, 3), 3, "d0b27b")
			for x in [-20, 20]:
				flower(Vector2(x, 11), "edc0d4", 7)
		"duckstatue":
			ellipse(Vector2(0, 12), Vector2(25, 12), "b9b0c1")
			ellipse(Vector2(0, -5), Vector2(23, 15), "f6e5b5")
			circle(Vector2(13, -23), 14, "f6e5b5")
			poly([Vector2(21, -22), Vector2(36, -17), Vector2(21, -14)], "dfab7d")
			circle(Vector2(17, -25), 2, "7c6873")
			ellipse(Vector2(-5, -5), Vector2(12, 8), "e0c994")
		"wheelbarrow":
			circle(Vector2(-24, 19), 12, "a98d9a")
			circle(Vector2(-24, 19), 6, "dfc3aa")
			poly([Vector2(-39, -19), Vector2(28, -19), Vector2(16, 14), Vector2(-24, 14)], "9ab7a4")
			line(Vector2(20, -10), Vector2(47, -22), "b49878", 4)
			line(Vector2(19, 11), Vector2(24, 27), "b49878", 4)
			for i in range(5):
				flower(Vector2(-27 + i * 11, -20 - (i % 2) * 9), "e4afc5", 8)
		"vegetablepatch":
			box(Rect2(-47, -30, 94, 60), "b89e81", 6)
			for x in range(-33, 40, 23):
				for y in [-16, 14]:
					circle(Vector2(x, y), 9, "9ab589")
					line(Vector2(x - 8, y), Vector2(x + 8, y), "7a9b75", 2)
					circle(Vector2(x + 4, y + 2), 4, "e5a17c")
		"campfire":
			for i in range(8):
				var angle := TAU * i / 8.0
				ellipse(Vector2(cos(angle) * 28, sin(angle) * 16), Vector2(8, 6), "b8b3b3")
			line(Vector2(-19, -4), Vector2(20, 9), "a1876e", 7)
			line(Vector2(19, -4), Vector2(-20, 9), "a1876e", 7)
			poly([Vector2(-18, 1), Vector2(-10, -28), Vector2(-3, -17), Vector2(6, -46), Vector2(17, -10), Vector2(15, 4)], "edb878")
			poly([Vector2(-9, 2), Vector2(0, -25), Vector2(10, 2)], "f8da94")
	item_tint = -1
	draw_set_transform(Vector2.ZERO)


func draw_princess(pos: Vector2, look: Dictionary = {}, motion_phase: float = -1.0, seated: bool = false) -> void:
	if look.is_empty():
		look = game.outfit
	var dress: String = game.DRESS_COLORS[int(look.dress)]
	var hair: String = game.HAIR_COLORS[int(look.hair)]
	var skin: String = game.SKIN_COLORS[int(look.skin)]
	var hairstyle: int = int(look.hairstyle)
	var dress_style: int = int(look.get("dress_style", 0))
	var accessory: int = int(look.get("accessory", 1 if look.get("crown", true) else 0))
	var phase: float = game.walk_time if motion_phase < 0 and game.is_walking else maxf(0, motion_phase)
	var bob := sin(phase * 2) * 1.4
	var stride := sin(phase) * 3.5
	var p := pos + Vector2(0, bob)
	if not seated:
		ellipse(pos + Vector2(0, 7), Vector2(19, 7), "#68646c30")
	var shoes := Color(dress).darkened(0.25).to_html()
	if seated:
		box(Rect2(p + Vector2(-16, 0), Vector2(9, 7)), shoes, 3)
		box(Rect2(p + Vector2(7, 0), Vector2(9, 7)), shoes, 3)
	else:
		box(Rect2(p + Vector2(-9, -2 + stride), Vector2(7, 12)), shoes, 3)
		box(Rect2(p + Vector2(2, -2 - stride), Vector2(7, 12)), shoes, 3)
	match hairstyle:
		0, 7:
			ellipse(p + Vector2(0, -35 if hairstyle == 0 else -30), Vector2(17, 23 if hairstyle == 0 else 28), hair)
		1:
			circle(p + Vector2(0, -57), 9, hair)
		2, 9:
			for side in [-1, 1] if hairstyle == 2 else [1]:
				for i in range(4):
					circle(p + Vector2(side * 14, -38 + i * 6), 5 - i * 0.4, hair)
		3:
			box(Rect2(p + Vector2(-17, -53), Vector2(34, 26)), hair, 12)
		4:
			ellipse(p + Vector2(15, -30), Vector2(8, 23), hair)
			circle(p + Vector2(15, -48), 5, "e3afd0")
		5:
			for i in range(7):
				var angle := PI + i * PI / 6.0
				circle(p + Vector2(cos(angle) * 15, -39 + sin(angle) * 13), 8, hair)
		6:
			circle(p + Vector2(-15, -53), 9, hair)
			circle(p + Vector2(15, -53), 9, hair)
		8:
			ellipse(p + Vector2(0, -48), Vector2(14, 10), hair)
	if dress_style == 8:
		for side in [-1, 1]:
			ellipse(p + Vector2(side * 19, -27), Vector2(12, 17), "cde4e7")
			ellipse(p + Vector2(side * 20, -8), Vector2(10, 11), "ddd4f0")
	line(p + Vector2(-10, -27), p + Vector2(-18, -12 + stride), skin, 6)
	line(p + Vector2(10, -27), p + Vector2(18, -12 - stride), skin, 6)
	if seated:
		poly([p + Vector2(-9, -30), p + Vector2(9, -30), p + Vector2(12, -13), p + Vector2(18, -5), p + Vector2(-18, -5), p + Vector2(-12, -13)], dress)
		box(Rect2(p + Vector2(-16, -9), Vector2(32, 8)), dress, 4)
		line(p + Vector2(-13, -2), p + Vector2(-13, 2), skin, 4)
		line(p + Vector2(13, -2), p + Vector2(13, 2), skin, 4)
	elif dress_style == 7:
		box(Rect2(p + Vector2(-11, -31), Vector2(22, 25)), dress, 5)
		box(Rect2(p + Vector2(-10, -9), Vector2(8, 15)), "8a799c", 2)
		box(Rect2(p + Vector2(2, -9), Vector2(8, 15)), "8a799c", 2)
		for i in range(3):
			circle(p + Vector2(0, -24 + i * 7), 1.5, "f2d394")
	elif dress_style == 4:
		poly([p + Vector2(-9, -30), p + Vector2(9, -30), p + Vector2(11, -15), p + Vector2(24, -7), p + Vector2(17, -1), p + Vector2(-17, -1), p + Vector2(-24, -7), p + Vector2(-11, -15)], dress)
		line(p + Vector2(-7, -1), p + Vector2(-6, 5), skin, 4)
		line(p + Vector2(7, -1), p + Vector2(6, 5), skin, 4)
		line(p + Vector2(-19, -5), p + Vector2(19, -5), "f6dce7", 2)
	elif dress_style == 6:
		poly([p + Vector2(-8, -30), p + Vector2(8, -30), p + Vector2(11, -5), p + Vector2(22, 5), p + Vector2(-22, 5), p + Vector2(-11, -5)], dress)
		for i in range(3):
			draw_arc(p + Vector2(0, -18 + i * 6), 6, 0, PI, 10, color("e3ecdc"), 1, true)
	else:
		poly([p + Vector2(-8, -30), p + Vector2(8, -30), p + Vector2(20, 3), p + Vector2(13, 7), p + Vector2(-13, 7), p + Vector2(-20, 3)], dress)
		poly([p + Vector2(-3, -27), p + Vector2(3, -27), p + Vector2(10, 4), p + Vector2(-10, 4)], Color(dress).lightened(0.12).to_html())
		match dress_style:
			1:
				poly([p + Vector2(0, -14), p + Vector2(-12, -20), p + Vector2(-12, -8)], "f9e4ce")
				poly([p + Vector2(0, -14), p + Vector2(12, -20), p + Vector2(12, -8)], "f9e4ce")
			2:
				for offset in [Vector2(-9, -5), Vector2(8, 0), Vector2(1, -19)]:
					star(p + offset, 4, "f8dfa1")
			3:
				for i in range(3):
					var y := -10 + i * 6
					draw_arc(p + Vector2(0, y - 7), 12 + i * 3, 0.2, PI - 0.2, 14, color("f5d3e2"), 3, true)
			5:
				for i in range(4):
					line(p + Vector2(-10 - i * 2, -18 + i * 6), p + Vector2(10 + i * 2, -18 + i * 6), "ead8f0", 3)
		line(p + Vector2(-15, 3), p + Vector2(15, 3), "f5decd", 2)
	if dress_style != 7:
		line(p + Vector2(-12, -15), p + Vector2(12, -15), "f4dab4", 2)
		flower(p + Vector2(0, -14), "faeacb", 3)
	circle(p + Vector2(0, -42), 13, skin)
	ellipse(p + Vector2(0, -51), Vector2(15, 7), hair)
	poly([p + Vector2(-14, -50), p + Vector2(5, -51), p + Vector2(-8, -40)], hair)
	if hairstyle == 5:
		for i in range(5):
			circle(p + Vector2(-12 + i * 6, -52 - sin(i) * 3), 5, hair)
	circle(p + Vector2(-5, -41), 1.6, "554254")
	circle(p + Vector2(5, -41), 1.6, "554254")
	circle(p + Vector2(-8, -37), 2.5, "e9a8a2")
	circle(p + Vector2(8, -37), 2.5, "e9a8a2")
	draw_arc(p + Vector2(0, -37), 3, 0.25, PI - 0.25, 8, color("a6646c"), 1.1, true)
	match accessory:
		0:
			flower(p + Vector2(10, -52), "ecc0d0", 5)
		1:
			poly([p + Vector2(-12, -56), p + Vector2(-9, -66), p + Vector2(-4, -60), p + Vector2(0, -69), p + Vector2(4, -60), p + Vector2(9, -66), p + Vector2(12, -56)], "e7bc60")
			line(p + Vector2(-11, -55), p + Vector2(11, -55), "f5d68a", 3)
			circle(p + Vector2(0, -61), 2.5, "d17e9e")
		2:
			for i in range(5):
				flower(p + Vector2(-12 + i * 6, -54 - sin(i * PI / 4) * 5), "eac4d6", 4)
		3:
			for i in range(7):
				circle(p + Vector2(-12 + i * 4, -55 - sin(i * PI / 6) * 9), 2.5, "f2e6f7")
			poly([p + Vector2(0, -69), p + Vector2(4, -63), p + Vector2(0, -58), p + Vector2(-4, -63)], "b5dce8")
		4:
			poly([p + Vector2(0, -55), p + Vector2(-17, -68), p + Vector2(-17, -53)], "d991b8")
			poly([p + Vector2(0, -55), p + Vector2(17, -68), p + Vector2(17, -53)], "d991b8")
			circle(p + Vector2(0, -57), 4, "edb8ce")
		5:
			poly([p + Vector2(-18, -55), p + Vector2(1, -81), p + Vector2(17, -55)], "a28abe")
			ellipse(p + Vector2(0, -54), Vector2(23, 5), "c0a9d5")
			star(p + Vector2(0, -65), 4, "f3d791")
		6:
			ellipse(p + Vector2(0, -54), Vector2(24, 5), "ead09b")
			box(Rect2(p + Vector2(-13, -67), Vector2(26, 15)), "ead09b", 8)
			line(p + Vector2(-13, -55), p + Vector2(13, -55), "dcabc1", 3)
		7:
			for side in [-1, 1]:
				ellipse(p + Vector2(side * 8, -68), Vector2(5, 15), "f4e2dd")
				ellipse(p + Vector2(side * 8, -68), Vector2(2, 10), "e9b7c9")
		8:
			for i in range(5):
				star(p + Vector2(-19 + i * 9, -60 - sin(i * PI / 4) * 11), 4, "f6dca0")


func draw_villager(guest: Dictionary) -> void:
	var pos: Vector2 = game.guest_draw_position(guest)
	var seated: bool = guest.activity in ["sitting", "drinking", "eating", "bathing"]
	draw_princess(pos, guest.look, guest.phase if guest.activity == "walking" and guest.wave <= 0 else 0.0, seated)
	if guest.activity == "bathing":
		ellipse(pos + Vector2(0, 3), Vector2(48, 21), "fff7ef")
		for i in range(7):
			var foam := pos + Vector2(-35 + i * 11, -13 + sin(guest.elapsed * 2 + i) * 3)
			circle(foam, 7 + (i % 3), "edf5f5" if i % 2 else "fffaf2")
		return
	var skin: String = game.SKIN_COLORS[int(guest.look.skin)]
	if guest.activity == "playing" and guest.target in game.decorations[guest.room]:
		var swing: float = sin(guest.elapsed * 5) * 5
		var hand := pos + Vector2(-13 + swing, -22)
		line(pos + Vector2(-10, -27), hand, skin, 5)
		match guest.target.id:
			"pingpong":
				line(hand, hand - Vector2(0, 9), "c6a683", 3)
				circle(hand - Vector2(0, 14), 8, "d592b1")
			"pool_table":
				var direction: Vector2 = (Vector2(guest.target.x, guest.target.y) - hand).normalized()
				line(hand - direction * 10, hand + direction * 55, "e7c494", 3)
			"pinball":
				for side in [-1, 1]:
					line(pos + Vector2(side * 10, -27), pos + Vector2(side * 15, -32 + swing * 0.4), skin, 5)
	if guest.cup >= 0:
		var cup_pos := pos + Vector2(17, -14)
		if guest.activity == "drinking":
			cup_pos = pos + Vector2(8, -19 + sin(guest.elapsed * 2.2) * 1.5)
		draw_cup(cup_pos, guest.cup)
		line(pos + Vector2(10, -27), cup_pos + Vector2(6, 4), skin, 4)
		circle(cup_pos + Vector2(6, 4), 3, skin)
		if guest.activity == "drinking":
			line(cup_pos + Vector2(7, -18), pos + Vector2(0, -37), "fff9e9", 1.8)
	if guest.icecream >= 0:
		var cone_pos := pos + Vector2(-17, -14)
		if guest.activity == "eating":
			cone_pos = pos + Vector2(-8, -25 + sin(guest.elapsed * 2.2) * 2)
		draw_icecream(cone_pos, guest.icecream)
		line(pos + Vector2(-10, -27), cone_pos + Vector2(-4, 5), skin, 4)
		circle(cone_pos + Vector2(-4, 5), 3, skin)


func draw_icecream(pos: Vector2, flavor: int, scale_value: float = 1.0) -> void:
	var previous_tint := item_tint
	item_tint = -1
	poly([pos + Vector2(-6, 0) * scale_value, pos + Vector2(6, 0) * scale_value, pos + Vector2(0, 15) * scale_value], "d7b176")
	for i in range(3):
		line(pos + Vector2(-4 + i, 4 + i * 3) * scale_value, pos + Vector2(4 - i, 6 + i * 3) * scale_value, "ba935f", scale_value)
	circle(pos + Vector2(0, -6) * scale_value, 8 * scale_value, game.ICECREAM_COLORS[flavor])
	circle(pos + Vector2(-3, -8) * scale_value, 2 * scale_value, Color(game.ICECREAM_COLORS[flavor]).lightened(0.2).to_html())
	item_tint = previous_tint


func draw_cup(pos: Vector2, index: int, scale_value: float = 1.0) -> void:
	var previous_tint := item_tint
	item_tint = -1
	var hex: String = game.CUP_COLORS[index]
	poly([pos + Vector2(-6, -6) * scale_value, pos + Vector2(6, -6) * scale_value, pos + Vector2(4, 8) * scale_value, pos + Vector2(-4, 8) * scale_value], hex)
	ellipse(pos + Vector2(0, -6) * scale_value, Vector2(7, 2) * scale_value, "fff5e6")
	line(pos + Vector2(2, -6) * scale_value, pos + Vector2(2, -18) * scale_value, "fff9e9", 2 * scale_value)
	line(pos + Vector2(2, -18) * scale_value, pos + Vector2(7, -18) * scale_value, "fff9e9", 2 * scale_value)
	line(pos + Vector2(-3, -2) * scale_value, pos + Vector2(-2, 4) * scale_value, Color(hex).lightened(0.3).to_html(), scale_value)
	item_tint = previous_tint


func draw_pet(pos: Vector2, look: Dictionary, phase: float = 0.0) -> void:
	var id: String = game.PET_TYPES[int(look.type)].id
	var fur: String = game.PET_COLORS[int(look.color)]
	var light := Color(fur).lightened(0.23).to_html()
	var dark := Color(fur).darkened(0.18).to_html()
	var p := pos + Vector2(0, sin(phase * 2) * 1.3)
	var stride := sin(phase) * 2.5
	var birds := id in ["duck", "chick", "owl", "parrot"]
	var hoofed := id in ["deer", "pony", "unicorn"]
	var pattern: int = int(look.pattern)
	ellipse(pos + Vector2(0, 8), Vector2(24, 7), "#68646c30")
	# Tails, wings, and ears behind the face give every type its own silhouette.
	match id:
		"dog":
			ellipse(p + Vector2(23, -7), Vector2(6, 13), fur)
			for side in [-1, 1]:
				ellipse(p + Vector2(side * 19, -31), Vector2(7, 15), dark)
		"cat":
			draw_arc(p + Vector2(21, -9), 13, -PI * 0.6, PI * 0.5, 16, color(fur), 6, true)
			for side in [-1, 1]:
				poly([p + Vector2(side * 19, -25), p + Vector2(side * 18, -52), p + Vector2(side * 4, -38)], fur)
				poly([p + Vector2(side * 16, -32), p + Vector2(side * 16, -47), p + Vector2(side * 8, -38)], "e6b7c1")
		"bunny":
			circle(p + Vector2(23, -4), 7, "fff3e7")
			for side in [-1, 1]:
				ellipse(p + Vector2(side * 9, -51), Vector2(7, 22), fur)
				ellipse(p + Vector2(side * 9, -52), Vector2(3, 15), "e8b9c8")
		"fox":
			poly([p + Vector2(12, 4), p + Vector2(37, -3), p + Vector2(31, -29), p + Vector2(17, -13)], fur)
			poly([p + Vector2(31, -29), p + Vector2(36, -9), p + Vector2(22, -15)], "fff0dd")
			for side in [-1, 1]:
				poly([p + Vector2(side * 21, -23), p + Vector2(side * 15, -55), p + Vector2(side * 3, -38)], fur)
		"hamster", "panda", "sheep":
			for side in [-1, 1]:
				circle(p + Vector2(side * 15, -42), 8, "655969" if id == "panda" else dark)
				if id == "hamster":
					circle(p + Vector2(side * 15, -42), 4, "edc0c4")
		"hedgehog":
			for i in range(11):
				var angle := PI + i * PI / 10.0
				var center := p + Vector2(0, -9)
				poly([center + Vector2(cos(angle - 0.16), sin(angle - 0.16)) * 25, center + Vector2(cos(angle), sin(angle)) * 34, center + Vector2(cos(angle + 0.16), sin(angle + 0.16)) * 25], dark)
		"deer":
			for side in [-1, 1]:
				ellipse(p + Vector2(side * 17, -43), Vector2(11, 6), fur)
				line(p + Vector2(side * 9, -41), p + Vector2(side * 11, -59), "b39877", 3)
				line(p + Vector2(side * 11, -53), p + Vector2(side * 18, -57), "b39877", 2)
		"pony", "unicorn":
			ellipse(p + Vector2(23, -9), Vector2(7, 15), "c6a3cf" if id == "unicorn" else dark)
			for side in [-1, 1]:
				ellipse(p + Vector2(side * 10, -44), Vector2(5, 10), fur)
			if id == "unicorn":
				poly([p + Vector2(-4, -45), p + Vector2(0, -67), p + Vector2(5, -45)], "e4c68c")
		"dragon":
			for side in [-1, 1]:
				poly([p + Vector2(side * 12, -12), p + Vector2(side * 36, -32), p + Vector2(side * 29, -3), p + Vector2(side * 21, -8)], light)
				poly([p + Vector2(side * 11, -41), p + Vector2(side * 15, -59), p + Vector2(side * 19, -35)], "e6ce9d")
			poly([p + Vector2(11, 3), p + Vector2(37, 8), p + Vector2(29, -10)], fur)
		"axolotl":
			for side in [-1, 1]:
				for i in range(3):
					line(p + Vector2(side * 15, -28), p + Vector2(side * 29, -40 + i * 11), "c583b0", 4)
					circle(p + Vector2(side * 29, -40 + i * 11), 4, "e4a4c5")
		"parrot":
			for i in range(3):
				poly([p + Vector2(-12 + i * 8, -1), p + Vector2(-9 + i * 8, 17), p + Vector2(-5 + i * 8, -1)], dark if i % 2 else "d0b2d7")
	for side in [-1, 1]:
		var paw := "edb985" if birds else ("fff4e4" if pattern == 3 else dark)
		if hoofed:
			box(Rect2(p + Vector2(side * 12 - 4, -1 + stride * side), Vector2(8, 14)), dark, 3)
		else:
			ellipse(p + Vector2(side * 12, 6 + stride * side), Vector2(7, 5), paw)
	if id == "turtle":
		ellipse(p + Vector2(0, -9), Vector2(25, 18), dark)
		ellipse(p + Vector2(0, -12), Vector2(22, 17), fur)
		for offset in [Vector2(0, -17), Vector2(-12, -9), Vector2(12, -9)]:
			poly([p + offset + Vector2(-7, -5), p + offset + Vector2(7, -5), p + offset + Vector2(7, 5), p + offset + Vector2(0, 9), p + offset + Vector2(-7, 5)], light)
	elif id == "sheep":
		for i in range(7):
			var angle := TAU * i / 7.0
			circle(p + Vector2(cos(angle) * 15, -9 + sin(angle) * 9), 10, fur)
		ellipse(p + Vector2(0, -7), Vector2(18, 13), fur)
	else:
		ellipse(p + Vector2(0, -7), Vector2(20 if not hoofed else 23, 16), fur)
		ellipse(p + Vector2(0, -4), Vector2(11, 11), light)
	if birds:
		for side in [-1, 1]:
			ellipse(p + Vector2(side * 17, -9), Vector2(7, 13), dark)
	match pattern:
		1:
			for offset in [Vector2(-12, -7), Vector2(12, -4), Vector2(5, 3)]:
				circle(p + offset, 3.5, dark)
		2:
			for i in range(3):
				line(p + Vector2(-17, -10 + i * 6), p + Vector2(-5, -7 + i * 6), dark, 2)
		4:
			heart(p + Vector2(9, -2), 5, "e197b5")
		5:
			star(p + Vector2(9, -2), 6, "f0ce80")
	var head := p + Vector2(0, -29)
	if hoofed:
		ellipse(head, Vector2(13, 18), fur)
		ellipse(head + Vector2(0, 10), Vector2(13, 8), light)
		ellipse(head + Vector2(-5, -13), Vector2(7, 10), "c5a3d1" if id == "unicorn" else dark)
	elif id == "fox":
		poly([head + Vector2(-20, -8), head + Vector2(20, -8), head + Vector2(16, 8), head + Vector2(0, 19), head + Vector2(-16, 8)], fur)
		poly([head + Vector2(-17, 5), head + Vector2(0, 9), head + Vector2(17, 5), head + Vector2(0, 19)], "fff1df")
	elif id == "owl":
		circle(head, 22, fur)
		for side in [-1, 1]:
			circle(head + Vector2(side * 10, 0), 10, light)
	elif id == "axolotl":
		ellipse(head, Vector2(24, 15), fur)
	elif id == "turtle":
		circle(head, 13, light)
	else:
		circle(head, 18, fur)
		if id in ["dog", "hamster", "panda", "hedgehog"]:
			ellipse(head + Vector2(0, 8), Vector2(11, 8), light)
		if id == "sheep":
			for i in range(4):
				circle(head + Vector2(-12 + i * 8, -13), 6, light)
	if id == "panda":
		for side in [-1, 1]:
			ellipse(head + Vector2(side * 8, 0), Vector2(6, 8), "655969")
	var eye_x := 7 if hoofed else 9
	for side in [-1, 1]:
		circle(head + Vector2(side * eye_x, -1), 2.6 if id == "owl" else 2.1, "554957")
		circle(head + Vector2(side * eye_x - 0.5, -2), 0.8, "fff9ee")
	if birds:
		poly([head + Vector2(-5, 5), head + Vector2(5, 5), head + Vector2(0, 12)], "e5ac73")
		if id == "duck":
			ellipse(head + Vector2(0, 8), Vector2(12, 5), "e5ac73")
	else:
		circle(head + Vector2(0, 6), 2.4, "87606f")
		draw_arc(head + Vector2(0, 8), 4, 0.2, PI - 0.2, 10, color("986975"), 1, true)
	if id == "cat":
		for side in [-1, 1]:
			for i in range(2):
				line(head + Vector2(side * 9, 7 + i * 3), head + Vector2(side * 23, 4 + i * 6), "9c8390", 1)
	var collar: String = game.DRESS_COLORS[int(look.collar_color)]
	box(Rect2(p + Vector2(-14, -17), Vector2(28, 6)), collar, 3)
	circle(p + Vector2(10, -14), 2, "f4d48e")
	match int(look.collar_style):
		0:
			circle(p + Vector2(0, -9), 3.5, "f2d7a1")
		1:
			poly([p + Vector2(0, -13), p + Vector2(-12, -19), p + Vector2(-12, -7)], collar)
			poly([p + Vector2(0, -13), p + Vector2(12, -19), p + Vector2(12, -7)], collar)
			circle(p + Vector2(0, -13), 3, "f7dfdf")
		2:
			poly([p + Vector2(-7, -12), p + Vector2(7, -12), p + Vector2(2, 2), p + Vector2(-4, -3)], collar)
		3:
			heart(p + Vector2(0, -8), 5, "f1cc83")
		4:
			star(p + Vector2(0, -7), 6, "f1cc83")
		5:
			circle(p + Vector2(0, -7), 5, "e6c173")
			line(p + Vector2(-3, -5), p + Vector2(3, -5), "b28f57", 1)


func draw_pet_name(pos: Vector2, look: Dictionary, size: int) -> void:
	var value: String = look.name
	var width := font.get_string_size(value, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x + 28
	var center := Vector2(clampf(pos.x, 34 + width * 0.5, 918 - width * 0.5), maxf(122, pos.y))
	var collar: String = game.DRESS_COLORS[int(look.collar_color)]
	box(Rect2(center - Vector2(width * 0.5, 0), Vector2(width, size + 12)), Color(collar).lightened(0.65).to_html(), 8, collar)
	circle(center + Vector2(-width * 0.5 + 8, (size + 12) * 0.5), 2, "c8a76d")
	text(center + Vector2(-width * 0.5 + 17, size + 3), value, size, "66566f")


func heart(pos: Vector2, size: float, hex: String) -> void:
	circle(pos + Vector2(-size * 0.45, -size * 0.2), size * 0.58, hex)
	circle(pos + Vector2(size * 0.45, -size * 0.2), size * 0.58, hex)
	poly([pos + Vector2(-size, 0), pos + Vector2(size, 0), pos + Vector2(0, size * 1.2)], hex)


func star(pos: Vector2, size: float, hex: String) -> void:
	var points: Array = []
	for i in range(10):
		var angle := -PI * 0.5 + i * PI / 5.0
		points.append(pos + Vector2(cos(angle), sin(angle)) * size * (1.0 if i % 2 == 0 else 0.45))
	poly(points, hex)


func art_bounds(id: String) -> Rect2:
	var size: Vector2 = game.CATALOG[id].size
	if id == "drink_station":
		return Rect2(-54, -65, 108, 96)
	if id == "styling_station":
		return Rect2(-48, -73, 96, 104)
	if id in ["tree", "appletree", "pinetree", "palm"]:
		return Rect2(-52, -96, 104, 128)
	if id in ["gazebo", "arch", "swing"]:
		return Rect2(-64, -100, 128, 148)
	if not game.CATALOG[id].solid:
		return Rect2(-size.x * 0.5 - 5, -maxf(size.y * 0.5, 32), size.x + 10, maxf(size.y * 0.5, 32) + size.y * 0.5 + 5)
	var tops := {"sofa": 34, "bed": 67, "table": 35, "chair": 30, "plant": 40, "bench": 30, "stool": 25, "catbed": 28, "toybox": 43, "teddy": 43, "basket": 34, "crystal": 58, "tent": 90, "wardrobe": 70, "mirror": 77, "vanity": 73, "wishingwell": 83, "dining_table": 30, "desk": 30, "rosebush": 43, "duckstatue": 40, "pingpong": 46, "pool_table": 46, "pinball": 77, "snack_counter": 47, "jukebox": 75, "bulletin": 64, "dartboard": 61, "balloons": 80, "slide": 42, "seesaw": 16, "merry_go_round": 32, "sandbox": 34}
	var top: float = float(tops.get(id, 72))
	return Rect2(-size.x * 0.5 - 8, -top, size.x + 16, top + maxf(size.y * 0.5 + 8, 31))


func draw_ui_icon(id: String, look: Dictionary = {}) -> void:
	match id:
		"people":
			for i in range(3):
				var p := Vector2(-20 + i * 20, 4 if i != 1 else -6)
				box(Rect2(p + Vector2(-9, 5), Vector2(18, 20)), ["d6a2bf", "a2bdb1", "b8a7d5"][i], 7)
				circle(p - Vector2(0, 5), 10, ["edc9a9", "bd8a69", "936446"][i])
				circle(p + Vector2(-3, -6), 1.2, "695267")
				circle(p + Vector2(3, -6), 1.2, "695267")
		"community":
			box(Rect2(-28, -7, 56, 34), "b5d2c8", 4)
			poly([Vector2(-31, -7), Vector2(0, -30), Vector2(31, -7)], "b7a3c9")
			box(Rect2(-7, 3, 14, 24), "ead19c", 3)
			for x in [-18, 18]:
				box(Rect2(x - 5, 2, 10, 12), "eef4e5", 3)
			for i in range(3):
				circle(Vector2(-18 + i * 18, 24), 5, ["deb4c7", "b7a8d4", "edcc95"][i])
		"playground":
			poly([Vector2(-28, -24), Vector2(28, -24), Vector2(20, 22), Vector2(-12, 22)], "d991b8")
			line(Vector2(-28, -24), Vector2(-28, 24), "c0a16b", 4)
			line(Vector2(28, -24), Vector2(28, 24), "c0a16b", 4)
			line(Vector2(-28, -24), Vector2(28, -24), "c0a16b", 4)
			for x in [-18, 18]:
				line(Vector2(x, -24), Vector2(x, 10), "e8dbc4", 2)
				box(Rect2(x - 9, 10, 18, 8), "f2c9d9", 2)
			circle(Vector2(0, -2), 6, "e9c97f")
		"paw", "call_pet":
			ellipse(Vector2(0, 12), Vector2(17, 14), "bd91b2")
			for p in [Vector2(-23, -7), Vector2(-9, -20), Vector2(9, -20), Vector2(23, -7)]:
				ellipse(p, Vector2(7, 9), "bd91b2")
			if id == "call_pet":
				line(Vector2(19, -26), Vector2(19, 7), "bf9b61", 5)
				poly([Vector2(7, -1), Vector2(31, -1), Vector2(19, 13)], "bf9b61")
		"spots":
			circle(Vector2.ZERO, 26, "e8c7a4")
			for p in [Vector2(-13, -12), Vector2(10, -6), Vector2(-2, 15)]:
				circle(p, 7, "b88d75")
		"collar":
			draw_arc(Vector2.ZERO, 21, 0, TAU, 36, color("d594b5"), 9, true)
			box(Rect2(-5, 12, 15, 13), "f3d697", 3)
			circle(Vector2(1, 18), 2, "c9a775")
		"bow":
			poly([Vector2(0, 0), Vector2(-28, -20), Vector2(-28, 20)], "d79dbd")
			poly([Vector2(0, 0), Vector2(28, -20), Vector2(28, 20)], "d79dbd")
			circle(Vector2.ZERO, 8, "ebc2d5")
		"name_tag":
			poly([Vector2(-28, -4), Vector2(-13, -21), Vector2(27, -21), Vector2(27, 21), Vector2(-13, 21)], "efd59e")
			circle(Vector2(-16, -1), 4, "fffaf5")
			for i in range(3):
				line(Vector2(-4, -10 + i * 10), Vector2(20, -10 + i * 10), "b492a5", 3)
		"star":
			star(Vector2.ZERO, 29, "e9c97f")
		"house":
			box(Rect2(-25, -6, 50, 34), "f1d7b9", 4)
			poly([Vector2(-31, -5), Vector2(0, -31), Vector2(31, -5)], "d293b0")
			box(Rect2(5, 4, 12, 24), "bfa0c7", 6)
			box(Rect2(-17, 4, 13, 12), "afd6dd", 3)
		"garden":
			ellipse(Vector2(0, 22), Vector2(30, 8), "c0d6aa")
			line(Vector2(0, 20), Vector2(0, -13), "89ac87", 4)
			ellipse(Vector2(-11, 2), Vector2(12, 6), "a1c092")
			ellipse(Vector2(11, 12), Vector2(12, 6), "a1c092")
			flower(Vector2(0, -15), "e8aac8", 17)
		"dress", "gown":
			poly([Vector2(-11, -25), Vector2(11, -25), Vector2(9, -6), Vector2(28, 24), Vector2(-28, 24), Vector2(-9, -6)], "d591b6")
			line(Vector2(-8, -4), Vector2(8, -4), "f4d9a4", 3)
			flower(Vector2(0, -4), "f5e9c9", 5)
			line(Vector2(-23, 19), Vector2(23, 19), "f8d8e7", 3)
		"walk":
			for side in [-1, 1]:
				var p := Vector2(side * 11, -side * 9)
				ellipse(p, Vector2(8, 14), "a990b5")
				for i in range(3):
					circle(p + Vector2(-6 + i * 6, -20), 3, "a990b5")
		"paint":
			poly([Vector2(-18, 21), Vector2(-12, 27), Vector2(19, -13), Vector2(12, -19)], "bea276")
			poly([Vector2(9, -17), Vector2(20, -29), Vector2(30, -19), Vector2(19, -8)], "b193be")
			circle(Vector2(-18, -15), 7, "dba0bb")
			circle(Vector2(-28, -3), 4, "a2c1ac")
			circle(Vector2(24, 24), 5, "ddbc78")
		"palette":
			ellipse(Vector2.ZERO, Vector2(29, 25), "e6cfad")
			circle(Vector2(13, 10), 7, "fffaf5")
			for i in range(5):
				var angle := PI + i * PI / 4.0
				circle(Vector2(cos(angle) * 19, sin(angle) * 17), 5, game.DRESS_COLORS[i])
		"hair", "hair_color", "skin":
			circle(Vector2(0, 5), 21, "e6b48e")
			if id != "skin":
				ellipse(Vector2(-18, 5), Vector2(7, 21), "87654e")
				ellipse(Vector2(18, 5), Vector2(7, 21), "87654e")
				ellipse(Vector2(0, -12), Vector2(24, 12), "87654e")
				poly([Vector2(-24, -12), Vector2(11, -15), Vector2(-10, 3)], "87654e")
			for side in [-1, 1]:
				circle(Vector2(side * 8, 5), 2, "695165")
			if id == "hair_color":
				for i in range(3):
					circle(Vector2(-16 + i * 16, 24), 6, game.HAIR_COLORS[8 + i])
		"crown":
			poly([Vector2(-26, -15), Vector2(-15, -4), Vector2(0, -27), Vector2(15, -4), Vector2(26, -15), Vector2(21, 21), Vector2(-21, 21)], "e4bb64")
			line(Vector2(-20, 16), Vector2(20, 16), "f5d897", 4)
			poly([Vector2(0, -4), Vector2(6, 5), Vector2(0, 13), Vector2(-6, 5)], "d18fae")
		"floor", "wall":
			var colors: Array = game.FLOOR_COLORS if id == "floor" else game.WALL_COLORS
			var index: int = int(look.get("index", game.house_style[id]))
			box(Rect2(-28, -26, 56, 52), colors[index], 5, "c1a9b6")
			if id == "floor":
				for i in range(4):
					line(Vector2(-26, -12 + i * 12), Vector2(26, -12 + i * 12), "bfa885", 1)
				line(Vector2(-5, -25), Vector2(-5, -12), "bfa885", 1)
				line(Vector2(12, -12), Vector2(12, 0), "bfa885", 1)
			else:
				for x in [-16, 0, 16]:
					line(Vector2(x, -24), Vector2(x, 24), "ffffff60", 2)
					flower(Vector2(x, 0), "fffaf5", 4)
		"move":
			box(Rect2(-13, -1, 26, 26), "e6bd9e", 8)
			for i in range(4):
				line(Vector2(-10 + i * 7, 5), Vector2(-10 + i * 7, -18 + abs(i - 1) * 4), "e6bd9e", 6)
			line(Vector2(-12, 14), Vector2(-24, 2), "e6bd9e", 7)
		"remove":
			box(Rect2(-19, -15, 38, 43), "cc95af", 6)
			line(Vector2(-25, -20), Vector2(25, -20), "ad7e9b", 5)
			box(Rect2(-9, -28, 18, 6), "ad7e9b", 3)
			for x in [-10, 0, 10]:
				line(Vector2(x, -7), Vector2(x, 18), "f5d6e2", 2)
		"undo", "rotate":
			draw_arc(Vector2(0, 3), 21, -PI * 0.9, PI * 0.7, 24, color("a28cb3"), 6, true)
			poly([Vector2(-29, -16), Vector2(-11, -26), Vector2(-12, -5)], "a28cb3")
			if id == "rotate":
				box(Rect2(-7, -4, 14, 14), "e2bb84", 3)
		"cancel":
			line(Vector2(-18, -18), Vector2(18, 18), "cb8da8", 7)
			line(Vector2(18, -18), Vector2(-18, 18), "cb8da8", 7)
		"prev", "next":
			var side := -1 if id == "prev" else 1
			poly([Vector2(side * 19, 0), Vector2(-side * 12, -21), Vector2(-side * 12, 21)], "ac8cab")
		"moon":
			circle(Vector2.ZERO, 26, "bca6d4")
			circle(Vector2(12, -10), 23, "fffaf5")
			star(Vector2(19, 17), 7, "eacb87")
		"sun":
			circle(Vector2.ZERO, 17, "edca7f")
			for i in range(8):
				var direction := Vector2(cos(i * PI / 4), sin(i * PI / 4))
				line(direction * 22, direction * 29, "edca7f", 4)
		"save":
			box(Rect2(-25, -27, 50, 54), "a5bda9", 5)
			box(Rect2(-15, -27, 30, 18), "f4e6cb", 3)
			box(Rect2(-16, 1, 32, 25), "fff4e2", 3)
			line(Vector2(-10, 9), Vector2(10, 9), "c9c0b1", 2)
			line(Vector2(-10, 16), Vector2(10, 16), "c9c0b1", 2)
		"load":
			box(Rect2(-27, -13, 54, 40), "e4c797", 5)
			box(Rect2(-25, -21, 24, 12), "e4c797", 4)
			poly([Vector2(-29, 4), Vector2(29, 4), Vector2(21, 27), Vector2(-23, 27)], "efd9b4")
			line(Vector2(8, -29), Vector2(8, 7), "a58bbb", 6)
			poly([Vector2(-3, -2), Vector2(19, -2), Vector2(8, 12)], "a58bbb")
		"new":
			circle(Vector2.ZERO, 27, "d7e8d4")
			line(Vector2(-15, 0), Vector2(15, 0), "8aa68f", 6)
			line(Vector2(0, -15), Vector2(0, 15), "8aa68f", 6)
		"heart":
			heart(Vector2(0, -5), 26, "e4a8c3")


func draw_fireflies() -> void:
	var time := Time.get_ticks_msec() * 0.001
	for i in range(14):
		var pos := Vector2(85 + fmod(i * 113.0, 795.0), 398 + fmod(i * 47.0, 242.0))
		pos += Vector2(sin(time * 0.7 + i) * 8, cos(time * 0.5 + i * 2) * 6)
		circle(pos, 6, "#fff0b320")
		circle(pos, 1.8, "f9e5a2")
