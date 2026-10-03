extends Node2D

const SAVE_PATH := "user://princess_petal.json"
const WORLD_SCRIPT = preload("res://scripts/world.gd")
const GRID := 32.0
const CATALOG := {
	"sofa": {"name": "Rose sofa", "size": Vector2(96, 48), "solid": true},
	"bed": {"name": "Royal bed", "size": Vector2(80, 112), "solid": true},
	"table": {"name": "Tea table", "size": Vector2(64, 64), "solid": true},
	"chair": {"name": "Velvet chair", "size": Vector2(40, 48), "solid": true},
	"shelf": {"name": "Story shelf", "size": Vector2(80, 40), "solid": true},
	"plant": {"name": "Potted friend", "size": Vector2(40, 40), "solid": true},
	"rug": {"name": "Petal rug", "size": Vector2(112, 80), "solid": false},
	"lamp": {"name": "Golden lamp", "size": Vector2(32, 32), "solid": true},
	"flowers": {"name": "Flower patch", "size": Vector2(64, 32), "solid": false},
	"tree": {"name": "Blossom tree", "size": Vector2(64, 64), "solid": true},
	"bench": {"name": "Garden bench", "size": Vector2(96, 40), "solid": true},
	"fountain": {"name": "Wish fountain", "size": Vector2(80, 80), "solid": true},
	"lantern": {"name": "Little lantern", "size": Vector2(32, 32), "solid": true},
	"mushrooms": {"name": "Fairy mushrooms", "size": Vector2(48, 32), "solid": false},
	"hedge": {"name": "Heart hedge", "size": Vector2(64, 48), "solid": true},
	"stones": {"name": "Stepping stones", "size": Vector2(64, 32), "solid": false},
	"vanity": {"name": "Princess vanity", "size": Vector2(80, 48), "solid": true},
	"wardrobe": {"name": "Dress wardrobe", "size": Vector2(80, 48), "solid": true},
	"desk": {"name": "Writing desk", "size": Vector2(96, 48), "solid": true},
	"piano": {"name": "Little piano", "size": Vector2(96, 56), "solid": true},
	"fireplace": {"name": "Cozy fireplace", "size": Vector2(80, 48), "solid": true},
	"aquarium": {"name": "Fish tank", "size": Vector2(80, 48), "solid": true},
	"toybox": {"name": "Toy chest", "size": Vector2(64, 40), "solid": true},
	"teddy": {"name": "Teddy bear", "size": Vector2(40, 40), "solid": true},
	"catbed": {"name": "Sleeping kitten", "size": Vector2(64, 48), "solid": true},
	"heart_rug": {"name": "Heart rug", "size": Vector2(96, 80), "solid": false},
	"star_rug": {"name": "Star rug", "size": Vector2(96, 80), "solid": false},
	"cloud_rug": {"name": "Cloud rug", "size": Vector2(112, 64), "solid": false},
	"stool": {"name": "Round stool", "size": Vector2(40, 40), "solid": true},
	"dining_table": {"name": "Dinner for two", "size": Vector2(112, 64), "solid": true},
	"cupcake_cart": {"name": "Cupcake cart", "size": Vector2(80, 48), "solid": true},
	"mirror": {"name": "Standing mirror", "size": Vector2(48, 40), "solid": true},
	"easel": {"name": "Artist's easel", "size": Vector2(48, 48), "solid": true},
	"harp": {"name": "Golden harp", "size": Vector2(48, 48), "solid": true},
	"globe": {"name": "World globe", "size": Vector2(40, 40), "solid": true},
	"basket": {"name": "Knitting basket", "size": Vector2(48, 40), "solid": true},
	"bathtub": {"name": "Bubble bath", "size": Vector2(112, 64), "solid": true},
	"screen": {"name": "Dressing screen", "size": Vector2(96, 40), "solid": true},
	"crystal": {"name": "Magic crystals", "size": Vector2(48, 40), "solid": true},
	"chandelier": {"name": "Candle stand", "size": Vector2(48, 40), "solid": true},
	"swing": {"name": "Garden swing", "size": Vector2(112, 64), "solid": true},
	"gazebo": {"name": "Royal gazebo", "size": Vector2(112, 96), "solid": true},
	"birdbath": {"name": "Bird bath", "size": Vector2(48, 48), "solid": true},
	"birdhouse": {"name": "Bird house", "size": Vector2(40, 40), "solid": true},
	"arch": {"name": "Rose arch", "size": Vector2(96, 48), "solid": true},
	"rosebush": {"name": "Rose bush", "size": Vector2(64, 48), "solid": true},
	"sunflowers": {"name": "Sunflowers", "size": Vector2(64, 40), "solid": false},
	"lavender": {"name": "Lavender", "size": Vector2(64, 32), "solid": false},
	"tulips": {"name": "Tulips", "size": Vector2(64, 32), "solid": false},
	"daisies": {"name": "Daisies", "size": Vector2(64, 32), "solid": false},
	"pinetree": {"name": "Pine tree", "size": Vector2(64, 64), "solid": true},
	"appletree": {"name": "Apple tree", "size": Vector2(64, 64), "solid": true},
	"palm": {"name": "Palm tree", "size": Vector2(64, 64), "solid": true},
	"wishingwell": {"name": "Wishing well", "size": Vector2(80, 64), "solid": true},
	"picnic": {"name": "Picnic blanket", "size": Vector2(112, 80), "solid": false},
	"beehive": {"name": "Happy beehive", "size": Vector2(48, 48), "solid": true},
	"mailbox": {"name": "Royal mailbox", "size": Vector2(40, 40), "solid": true},
	"flags": {"name": "Party bunting", "size": Vector2(112, 32), "solid": true},
	"tent": {"name": "Fairy tent", "size": Vector2(96, 80), "solid": true},
	"fairydoor": {"name": "Fairy door", "size": Vector2(48, 40), "solid": true},
	"duckstatue": {"name": "Duck friend", "size": Vector2(48, 40), "solid": true},
	"wheelbarrow": {"name": "Flower wheelbarrow", "size": Vector2(80, 48), "solid": true},
	"vegetablepatch": {"name": "Vegetable patch", "size": Vector2(96, 64), "solid": false},
	"campfire": {"name": "Cozy campfire", "size": Vector2(64, 48), "solid": true},
}
const INDOOR_ITEMS := ["sofa", "bed", "table", "chair", "shelf", "plant", "rug", "lamp", "vanity", "wardrobe", "desk", "piano", "fireplace", "aquarium", "toybox", "teddy", "catbed", "heart_rug", "star_rug", "cloud_rug", "stool", "dining_table", "cupcake_cart", "mirror", "easel", "harp", "globe", "basket", "bathtub", "screen", "crystal", "chandelier"]
const OUTDOOR_ITEMS := ["flowers", "tree", "bench", "fountain", "lantern", "mushrooms", "hedge", "stones", "swing", "gazebo", "birdbath", "birdhouse", "arch", "rosebush", "sunflowers", "lavender", "tulips", "daisies", "pinetree", "appletree", "palm", "wishingwell", "picnic", "beehive", "mailbox", "flags", "tent", "fairydoor", "duckstatue", "wheelbarrow", "vegetablepatch", "campfire"]
const DRESS_COLORS := ["#d979a4", "#a69ada", "#79b9bd", "#edb65d", "#92b887", "#e4a494", "#ed7779", "#77a6de", "#c47dd7", "#e5d6b2", "#55a99d", "#8062ae"]
const HAIR_COLORS := ["#65443b", "#c18749", "#e8c678", "#343345", "#c27682", "#ded2ec", "#983e38", "#eee1bd", "#9b82c2", "#66b1ac", "#687baf", "#e699b7"]
const SKIN_COLORS := ["#f6d5bb", "#e6b48e", "#c68b65", "#956246", "#694532", "#ffe5d2", "#b47757", "#50352e"]
const FLOOR_COLORS := ["#e7c9a0", "#d2b7cb", "#b9c9bd", "#c0d5e7", "#ecc0ae", "#dbcba6", "#baa7cf", "#d2dcc0"]
const WALL_COLORS := ["#f2dce6", "#ddd8ef", "#dbe9dd", "#d5e8f2", "#ffe1ca", "#fcf0ce", "#e5d6f3", "#e8edd1"]
const DRESS_STYLES := ["Ball gown", "Ribbon gown", "Star gown", "Rose ruffles", "Ballet tutu", "Striped gown", "Mermaid gown", "Royal jacket", "Fairy wings"]
const HAIRSTYLES := ["Waves", "Bun", "Braids", "Bob", "Ponytail", "Curls", "Twin buns", "Long hair", "Pixie", "Side braid"]
const ACCESSORIES := ["Flower clip", "Golden crown", "Flower wreath", "Pearl tiara", "Big bow", "Magic hat", "Sun hat", "Bunny ears", "Star halo"]
const PAGE_SIZE := 9

var room := "garden"
var mode := "explore"
var tool := "place"
var selected := ""
var turn := 0
var player_pos := Vector2(448, 416)
var facing := 1
var walk_time := 0.0
var is_walking := false
var night := false
var outfit := {"dress": 0, "hair": 0, "skin": 0, "hairstyle": 0, "crown": true, "dress_style": 0, "accessory": 1}
var house_style := {"floor": 0, "wall": 0}
var decorations := {"house": [], "garden": []}
var held_original: Dictionary = {}
var undo_items: Array = []
var undo_room := ""
var world: Node2D
var sidebar: VBoxContainer
var location_label: Label
var hint_label: Label
var toast_label: Label
var room_button: Button
var night_button: Button
var mode_buttons: Dictionary = {}
var autosave_timer := 0.0
var toast_timer := 0.0
var save_path := SAVE_PATH
var catalog_page := 0
var wardrobe_page := 0
var decor_tab := "items"
var wardrobe_tab := "dress_style"
var paint_index := -1
var visitors: Array[Dictionary] = []
var navigation: Dictionary = {}
var navigation_dirty := true


func _ready() -> void:
	seed_defaults()
	load_game()
	world = Node2D.new()
	world.set_script(WORLD_SCRIPT)
	world.game = self
	add_child(world)
	build_ui()
	seed_visitors()
	refresh_sidebar()
	notify("Welcome, Princess! Your little kingdom is yours to make.")
	get_tree().auto_accept_quit = false


func seed_defaults() -> void:
	decorations.house = [item("rug", 464, 432), item("sofa", 464, 304), item("table", 464, 432), item("bed", 752, 288), item("shelf", 240, 240), item("plant", 816, 592), item("lamp", 656, 240)]
	decorations.garden = [item("flowers", 208, 432), item("flowers", 624, 432), item("bench", 240, 592), item("tree", 112, 544), item("lantern", 592, 336), item("mushrooms", 688, 592)]
	navigation_dirty = true


func item(id: String, x: float, y: float, rotation: int = 0, paint: int = -1) -> Dictionary:
	return {"id": id, "x": x, "y": y, "turn": rotation, "color": paint}


func _process(delta: float) -> void:
	var direction := Vector2.ZERO
	var arrows_enabled := get_viewport().gui_get_focus_owner() == null
	direction.x = float(Input.is_physical_key_pressed(KEY_D) or (arrows_enabled and Input.is_physical_key_pressed(KEY_RIGHT))) - float(Input.is_physical_key_pressed(KEY_A) or (arrows_enabled and Input.is_physical_key_pressed(KEY_LEFT)))
	direction.y = float(Input.is_physical_key_pressed(KEY_S) or (arrows_enabled and Input.is_physical_key_pressed(KEY_DOWN))) - float(Input.is_physical_key_pressed(KEY_W) or (arrows_enabled and Input.is_physical_key_pressed(KEY_UP)))
	is_walking = direction.length_squared() > 0.0
	if is_walking:
		walk_time += delta * 9.0
		if direction.x != 0:
			facing = 1 if direction.x > 0 else -1
		var step := direction.normalized() * 185.0 * delta
		var next := player_pos + Vector2(step.x, 0)
		if can_walk(next):
			player_pos = next
		next = player_pos + Vector2(0, step.y)
		if can_walk(next):
			player_pos = next
	else:
		walk_time = 0.0
	update_visitors(delta)
	if room == "garden" and player_pos.distance_to(Vector2(448, 400)) < 70:
		hint_label.text = "E  Enter your cottage     •     WASD / arrows  Walk"
	elif room == "house" and player_pos.y > 610 and absf(player_pos.x - 464) < 85:
		hint_label.text = "E  Step into the garden     •     WASD / arrows  Walk"
	else:
		hint_label.text = "WASD / arrows  Walk     •     B  Decorate     •     C  Dress up     •     Esc  Cancel"
	autosave_timer += delta
	if autosave_timer >= 15.0:
		save_game()
		autosave_timer = 0
	if toast_timer > 0:
		toast_timer -= delta
		toast_label.visible = toast_timer > 0
	world.queue_redraw()


func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.physical_keycode:
		KEY_E:
			if (room == "garden" and player_pos.distance_to(Vector2(448, 400)) < 70) or (room == "house" and player_pos.y > 610 and absf(player_pos.x - 464) < 85):
				switch_room()
		KEY_B:
			set_mode("decorate" if mode != "decorate" else "explore")
		KEY_C:
			set_mode("dress" if mode != "dress" else "explore")
		KEY_R:
			rotate_selection()
		KEY_ESCAPE:
			cancel_placement()
			set_mode("explore")
		KEY_Z:
			if event.ctrl_pressed or event.meta_pressed:
				undo_edit()
		KEY_F5:
			if save_game():
				notify("Your kingdom is saved.")


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_RIGHT:
			cancel_placement()
			refresh_sidebar()
		elif event.button_index == MOUSE_BUTTON_LEFT:
			var pos := get_global_mouse_position()
			if not Rect2(24, 116, 904, 596).has_point(pos):
				return
			var focus := get_viewport().gui_get_focus_owner()
			if focus != null:
				focus.release_focus()
			if mode == "decorate":
				edit_at(pos)
			elif room == "garden" and Rect2(400, 326, 90, 85).has_point(pos):
				switch_room()
			else:
				for guest in visitors:
					if guest.room == room and pos.distance_to(guest.pos - Vector2(0, 25)) < 30:
						guest.wave = 3.0


func room_bounds(place: String = "") -> Rect2:
	return Rect2(96, 216, 768, 448) if (room if place.is_empty() else place) == "house" else Rect2(48, 144, 848, 544)


func fixed_obstacles(place: String = "") -> Array[Rect2]:
	if (room if place.is_empty() else place) == "house":
		return []
	return [Rect2(112, 165, 384, 218), Rect2(704, 144, 192, 192)]


func item_rect(data: Dictionary) -> Rect2:
	var size: Vector2 = CATALOG[data.id].size
	if int(data.turn) % 2 == 1:
		size = Vector2(size.y, size.x)
	return Rect2(Vector2(data.x, data.y) - size * 0.5, size)


func can_walk(pos: Vector2, place: String = "") -> bool:
	if place.is_empty():
		place = room
	if not room_bounds(place).grow(-12).has_point(pos):
		return false
	for obstacle in fixed_obstacles(place):
		if obstacle.grow(12).has_point(pos):
			return false
	for data in decorations[place]:
		if CATALOG[data.id].solid and item_rect(data).grow(10).has_point(pos):
			return false
	return true


func snap_to_grid(pos: Vector2) -> Vector2:
	return (pos / GRID).floor() * GRID + Vector2.ONE * GRID * 0.5


func can_place(data: Dictionary, check_player: bool = true) -> bool:
	var rect := item_rect(data).grow(-2)
	if not room_bounds().encloses(rect):
		return false
	if data.id in ["tree", "pinetree", "appletree", "palm", "gazebo", "arch", "swing"] and not Rect2(24, 116, 904, 596).encloses(Rect2(Vector2(data.x - 60, data.y - 96), Vector2(120, 144))):
		return false
	for obstacle in fixed_obstacles():
		if obstacle.intersects(rect):
			return false
	# Keep the doorway clear so decorating never locks the princess inside.
	var doorway := Rect2(416, 600, 96, 64) if room == "house" else Rect2(400, 376, 96, 64)
	if rect.intersects(doorway):
		return false
	if CATALOG[data.id].solid:
		if check_player and rect.grow(14).has_point(player_pos):
			return false
		if check_player:
			for guest in visitors:
				if guest.room == room and rect.grow(12).has_point(guest.pos):
					return false
		for existing in decorations[room]:
			if CATALOG[existing.id].solid and item_rect(existing).grow(-2).intersects(rect):
				return false
	return true


func preview_item() -> Dictionary:
	var pos := snap_to_grid(get_global_mouse_position())
	return item(selected, pos.x, pos.y, turn, paint_index)


func remember_edit() -> void:
	undo_items = decorations[room].duplicate(true)
	undo_room = room


func edit_at(pos: Vector2) -> void:
	if not selected.is_empty() and tool == "place":
		var grid_pos := snap_to_grid(pos)
		var data := item(selected, grid_pos.x, grid_pos.y, turn, paint_index)
		if not can_place(data):
			notify("Try a clear space. Keep the doorway open!")
			return
		if held_original.is_empty():
			remember_edit()
		decorations[room].append(data)
		navigation_dirty = true
		if not held_original.is_empty():
			held_original.clear()
			selected = ""
			tool = "move"
			refresh_sidebar()
		notify("A lovely touch! Keep decorating, or right-click to finish.")
		save_game()
		return
	if tool not in ["move", "remove"]:
		return
	var objects: Array = decorations[room]
	for index in range(objects.size() - 1, -1, -1):
		if item_rect(objects[index]).has_point(pos):
			remember_edit()
			var data: Dictionary = objects.pop_at(index)
			navigation_dirty = true
			if tool == "move":
				held_original = data
				selected = data.id
				turn = int(data.turn)
				paint_index = int(data.get("color", -1))
				tool = "place"
				notify("Click a new spot. R rotates; right-click puts it back.")
			else:
				notify("Removed. You can always add it again.")
				save_game()
			refresh_sidebar()
			return


func cancel_placement() -> void:
	if not held_original.is_empty():
		decorations[room].append(held_original.duplicate())
		navigation_dirty = true
		held_original.clear()
	selected = ""
	turn = 0
	tool = "place"


func undo_edit() -> void:
	cancel_placement()
	if undo_room.is_empty():
		notify("Decorate something first, then undo your last edit.")
		return
	decorations[undo_room] = undo_items.duplicate(true)
	navigation_dirty = true
	undo_room = ""
	refresh_sidebar()
	notify("Last decoration edit undone.")
	save_game()


func rotate_selection() -> void:
	if mode == "decorate" and not selected.is_empty():
		turn = (turn + 1) % 4
		notify("Rotated a quarter turn.")


func switch_room() -> void:
	cancel_placement()
	room = "house" if room == "garden" else "garden"
	catalog_page = 0
	decor_tab = "items"
	player_pos = Vector2(464, 632) if room == "house" else Vector2(448, 416)
	location_label.text = "PETAL COTTAGE" if room == "house" else "THE ROYAL GARDEN"
	room_button.text = "Garden  →" if room == "house" else "My cottage  →"
	refresh_sidebar()
	notify("Home, sweet home." if room == "house" else "A little fresh air and a lot of possibility.")
	save_game()


func set_mode(value: String) -> void:
	cancel_placement()
	mode = value
	for key in mode_buttons:
		mode_buttons[key].button_pressed = key == mode
	refresh_sidebar()


func select_item(id: String) -> void:
	cancel_placement()
	selected = id
	decor_tab = "items"
	tool = "place"
	refresh_sidebar()


func choose_tool(value: String) -> void:
	cancel_placement()
	tool = value
	refresh_sidebar()


func update_outfit(key: String, value: Variant) -> void:
	outfit[key] = value
	if key == "accessory":
		outfit.crown = int(value) == 1
	save_game()
	refresh_sidebar()


func update_style(key: String, value: int) -> void:
	house_style[key] = value
	save_game()
	refresh_sidebar()


func toggle_night() -> void:
	night = not night
	night_button.text = "Sunrise" if night else "Moonlight"
	set_picture(night_button, "icon", "sun" if night else "moon")
	save_game()


func notify(message: String) -> void:
	toast_label.text = "  " + message + "  "
	toast_label.visible = true
	toast_timer = 4.5


func panel_style(color: Color, radius: int = 12, border: Color = Color.TRANSPARENT) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.set_corner_radius_all(radius)
	style.border_color = border
	style.set_border_width_all(1 if border.a > 0 else 0)
	style.content_margin_left = 14
	style.content_margin_right = 14
	style.content_margin_top = 10
	style.content_margin_bottom = 10
	return style


func label(text: String, size: int = 16, color: Color = Color("66566f")) -> Label:
	var node := Label.new()
	node.text = text
	node.add_theme_font_size_override("font_size", size)
	node.add_theme_color_override("font_color", color)
	return node


func button(text: String, action: Callable, active: bool = false) -> Button:
	var node := Button.new()
	node.text = text
	node.custom_minimum_size.y = 40
	node.focus_mode = Control.FOCUS_ALL
	node.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	node.add_theme_font_size_override("font_size", 15)
	node.add_theme_color_override("font_color", Color("66566f"))
	node.add_theme_color_override("font_hover_color", Color("66566f"))
	node.add_theme_color_override("font_pressed_color", Color("66566f"))
	node.add_theme_color_override("font_focus_color", Color("66566f"))
	node.add_theme_stylebox_override("normal", panel_style(Color("fffaf5"), 10, Color("e8d9dd")))
	node.add_theme_stylebox_override("hover", panel_style(Color("f9e4ed"), 10, Color("d9a7bb")))
	node.add_theme_stylebox_override("pressed", panel_style(Color("f3d1e0"), 10, Color("cc8eaa")))
	var focus_style := panel_style(Color.TRANSPARENT, 10, Color("805276"))
	focus_style.set_border_width_all(3)
	node.add_theme_stylebox_override("focus", focus_style)
	if active:
		node.add_theme_stylebox_override("normal", panel_style(Color("f3d1e0"), 10, Color("cc8eaa")))
	node.pressed.connect(action)
	return node


func picture_button(kind: String, value: Variant, title: String, action: Callable, active: bool = false, dimensions: Vector2 = Vector2(86, 84), look: Dictionary = {}) -> Button:
	var node := button("", action, active)
	node.custom_minimum_size = dimensions
	node.tooltip_text = title
	node.clip_contents = true
	for state in ["normal", "hover", "pressed"]:
		var style: StyleBoxFlat = node.get_theme_stylebox(state).duplicate()
		style.content_margin_left = 2
		style.content_margin_right = 2
		style.content_margin_top = 2
		style.content_margin_bottom = 2
		node.add_theme_stylebox_override(state, style)
	set_picture(node, kind, value, look)
	if active:
		var check := label("✓", 17, Color("805276"))
		check.position = Vector2(5, 2)
		check.mouse_filter = Control.MOUSE_FILTER_IGNORE
		node.add_child(check)
	return node


func set_picture(node: Button, kind: String, value: Variant, look: Dictionary = {}) -> void:
	var old := node.get_node_or_null("Picture")
	if old != null:
		node.remove_child(old)
		old.queue_free()
	node.text = ""
	var art := Node2D.new()
	art.name = "Picture"
	art.set_script(WORLD_SCRIPT)
	art.game = self
	art.picture_kind = kind
	art.picture_value = value
	art.picture_look = look.duplicate(true)
	node.add_child(art)
	node.set_meta("picture_kind", kind)
	node.resized.connect(layout_picture.bind(node, art))
	layout_picture(node, art)


func layout_picture(node: Button, art: Node2D) -> void:
	if not is_instance_valid(art):
		return
	var bounds: Rect2 = art.art_bounds(str(art.picture_value)) if art.picture_kind == "item" else Rect2(-32, -32, 64, 64)
	if art.picture_kind == "princess":
		bounds = Rect2(-28, -83, 56, 98)
	var dimensions := node.size.max(node.custom_minimum_size)
	var scale_value := minf((dimensions.x - 12) / bounds.size.x, (dimensions.y - 12) / bounds.size.y)
	art.scale = Vector2.ONE * scale_value
	art.position = dimensions * 0.5 - bounds.get_center() * scale_value


func build_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var header := PanelContainer.new()
	header.position = Vector2(20, 16)
	header.size = Vector2(1240, 78)
	header.add_theme_stylebox_override("panel", panel_style(Color("fffaf5"), 18))
	layer.add_child(header)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	header.add_child(row)
	var title := VBoxContainer.new()
	title.custom_minimum_size.x = 280
	row.add_child(title)
	title.add_child(label("Princess Petal", 29, Color("805276")))
	title.add_child(label("A LITTLE ROYAL HOME  /  MAKE IT YOURS", 11, Color("9b889b")))
	for entry in [["explore", "Explore"], ["decorate", "Decorate"], ["dress", "Dress up"]]:
		var value: String = entry[0]
		var node := picture_button("icon", {"explore": "walk", "decorate": "paint", "dress": "dress"}[value], entry[1], set_mode.bind(value), false, Vector2(92, 56))
		node.toggle_mode = true
		node.button_pressed = value == mode
		row.add_child(node)
		mode_buttons[value] = node
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(spacer)
	night_button = picture_button("icon", "sun" if night else "moon", "Sunrise / Moonlight", toggle_night, false, Vector2(66, 56))
	row.add_child(night_button)
	row.add_child(picture_button("icon", "save", "Save", func():
		if save_game():
			notify("Your kingdom is saved.")
	, false, Vector2(66, 56)))
	var side_panel := PanelContainer.new()
	side_panel.position = Vector2(948, 112)
	side_panel.size = Vector2(312, 604)
	side_panel.add_theme_stylebox_override("panel", panel_style(Color("fffaf5"), 18))
	layer.add_child(side_panel)
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.follow_focus = true
	side_panel.add_child(scroll)
	sidebar = VBoxContainer.new()
	sidebar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sidebar.add_theme_constant_override("separation", 8)
	scroll.add_child(sidebar)
	var footer := PanelContainer.new()
	footer.position = Vector2(20, 732)
	footer.size = Vector2(1240, 50)
	footer.add_theme_stylebox_override("panel", panel_style(Color("fffaf5"), 14))
	layer.add_child(footer)
	var footer_row := HBoxContainer.new()
	footer.add_child(footer_row)
	location_label = label("PETAL COTTAGE" if room == "house" else "THE ROYAL GARDEN", 12, Color("9f778b"))
	location_label.custom_minimum_size.x = 208
	footer_row.add_child(location_label)
	hint_label = label("", 14)
	hint_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	footer_row.add_child(hint_label)
	footer_row.add_child(label("Auto-save on", 12, Color("ab929e")))
	toast_label = label("", 15, Color("fffaf5"))
	toast_label.position = Vector2(46, 122)
	toast_label.add_theme_stylebox_override("normal", panel_style(Color("80647e"), 10))
	layer.add_child(toast_label)


func refresh_sidebar() -> void:
	for child in sidebar.get_children():
		sidebar.remove_child(child)
		child.queue_free()
	room_button = picture_button("icon", "garden" if room == "house" else "house", "Garden" if room == "house" else "My cottage", switch_room, false, Vector2(276, 48))
	sidebar.add_child(room_button)
	match mode:
		"decorate":
			build_decorate_panel()
		"dress":
			build_dress_panel()
		_:
			build_explore_panel()


func paragraph(text: String) -> Label:
	var node := label(text, 15)
	node.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return node


func build_explore_panel() -> void:
	sidebar.add_child(picture_button("icon", "paint", "Decorate", set_mode.bind("decorate"), false, Vector2(276, 142)))
	sidebar.add_child(picture_button("princess", "", "Dress up", set_mode.bind("dress"), false, Vector2(276, 180), outfit))
	sidebar.add_child(picture_button("icon", "heart", "Say hello to a friend! Click someone walking around.", func():
		for guest in visitors:
			if guest.room == room:
				guest.wave = 3.0
	, false, Vector2(276, 90)))


func build_decorate_panel() -> void:
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 6)
	sidebar.add_child(tabs)
	var entries := [["items", "sofa" if room == "house" else "flowers"], ["color", "palette"]]
	if room == "house":
		entries.append_array([["floor", "floor"], ["wall", "wall"]])
	for entry in entries:
		var kind := "item" if entry[0] == "items" else "icon"
		var node := picture_button(kind, entry[1], str(entry[0]).capitalize(), set_decor_tab.bind(entry[0]), decor_tab == entry[0], Vector2(62, 44))
		node.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tabs.add_child(node)
	var tools := HBoxContainer.new()
	tools.add_theme_constant_override("separation", 4)
	sidebar.add_child(tools)
	for entry in [["move", choose_tool.bind("move")], ["remove", choose_tool.bind("remove")], ["undo", undo_edit], ["rotate", rotate_selection], ["cancel", func(): cancel_placement(); refresh_sidebar()]]:
		tools.add_child(picture_button("icon", entry[0], str(entry[0]).capitalize(), entry[1], tool == entry[0], Vector2(51, 42)))
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(grid)
	var ids: Array = INDOOR_ITEMS if room == "house" else OUTDOOR_ITEMS
	if decor_tab == "items":
		for index in range(catalog_page * PAGE_SIZE, mini((catalog_page + 1) * PAGE_SIZE, ids.size())):
			var id: String = ids[index]
			grid.add_child(picture_button("item", id, CATALOG[id].name, select_item.bind(id), selected == id, Vector2(86, 88), {"color": paint_index}))
		add_pages(catalog_page, ceili(ids.size() / float(PAGE_SIZE)), false)
	elif decor_tab == "color":
		var sample := selected if not selected.is_empty() else ("sofa" if room == "house" else "flowers")
		for index in range(-1, DRESS_COLORS.size()):
			grid.add_child(picture_button("item", sample, "Original color" if index == -1 else "Color " + str(index + 1), choose_paint.bind(index), paint_index == index, Vector2(86, 72), {"color": index}))
	else:
		var colors: Array = FLOOR_COLORS if decor_tab == "floor" else WALL_COLORS
		for index in range(colors.size()):
			grid.add_child(picture_button("icon", decor_tab, "Color " + str(index + 1), update_style.bind(decor_tab, index), int(house_style[decor_tab]) == index, Vector2(86, 84), {"index": index}))


func build_dress_panel() -> void:
	var tabs := GridContainer.new()
	tabs.columns = 3
	tabs.add_theme_constant_override("h_separation", 6)
	tabs.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(tabs)
	for entry in [["dress_style", "gown"], ["dress", "palette"], ["hairstyle", "hair"], ["hair", "hair_color"], ["skin", "skin"], ["accessory", "crown"]]:
		tabs.add_child(picture_button("icon", entry[1], str(entry[0]).capitalize(), set_wardrobe_tab.bind(entry[0]), wardrobe_tab == entry[0], Vector2(86, 44)))
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(grid)
	var count := wardrobe_count()
	for index in range(wardrobe_page * PAGE_SIZE, mini((wardrobe_page + 1) * PAGE_SIZE, count)):
		var look: Dictionary = outfit.duplicate()
		look[wardrobe_tab] = index
		var current: int = int(outfit.get(wardrobe_tab, 0))
		grid.add_child(picture_button("princess", index, wardrobe_tab.capitalize() + " " + str(index + 1), update_outfit.bind(wardrobe_tab, index), current == index, Vector2(86, 112), look))
	add_pages(wardrobe_page, ceili(count / float(PAGE_SIZE)), true)


func wardrobe_count() -> int:
	return {"dress_style": DRESS_STYLES.size(), "dress": DRESS_COLORS.size(), "hairstyle": HAIRSTYLES.size(), "hair": HAIR_COLORS.size(), "skin": SKIN_COLORS.size(), "accessory": ACCESSORIES.size()}[wardrobe_tab]


func set_decor_tab(value: String) -> void:
	decor_tab = value
	refresh_sidebar()


func set_wardrobe_tab(value: String) -> void:
	wardrobe_tab = value
	wardrobe_page = 0
	refresh_sidebar()


func choose_paint(value: int) -> void:
	paint_index = value
	decor_tab = "items"
	refresh_sidebar()


func change_page(value: int, wardrobe: bool) -> void:
	if wardrobe:
		wardrobe_page = value
	else:
		catalog_page = value
	refresh_sidebar()


func add_pages(current: int, count: int, wardrobe: bool) -> void:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 4)
	sidebar.add_child(row)
	row.add_child(picture_button("icon", "prev", "Previous pictures", change_page.bind(posmod(current - 1, count), wardrobe), false, Vector2(44, 38)))
	for index in range(count):
		var node := button("●" if index == current else "○", change_page.bind(index, wardrobe), index == current)
		node.custom_minimum_size = Vector2(32, 38)
		node.add_theme_font_size_override("font_size", 12)
		for state in ["normal", "hover", "pressed"]:
			var style: StyleBoxFlat = node.get_theme_stylebox(state).duplicate()
			style.content_margin_left = 4
			style.content_margin_right = 4
			node.add_theme_stylebox_override(state, style)
		row.add_child(node)
	row.add_child(picture_button("icon", "next", "More pictures", change_page.bind((current + 1) % count, wardrobe), false, Vector2(44, 38)))


func rebuild_navigation() -> void:
	# ponytail: rebuild tiny room grids after edits; incremental cells if the world grows.
	for place in ["garden", "house"]:
		var grid := AStarGrid2D.new()
		grid.region = Rect2i(0, 0, 58, 44)
		grid.cell_size = Vector2(16, 16)
		grid.offset = Vector2(8, 8)
		grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
		grid.update()
		for x in range(58):
			for y in range(44):
				grid.set_point_solid(Vector2i(x, y), not can_walk(Vector2(x * 16 + 8, y * 16 + 8), place))
		navigation[place] = grid
	for guest in visitors:
		guest.path = PackedVector2Array()
		if not can_walk(guest.pos, guest.room):
			guest.pos = nearest_open_point(guest.pos, guest.room)
	navigation_dirty = false


func nearest_open_point(pos: Vector2, place: String) -> Vector2:
	var closest := pos
	var distance := INF
	var grid: AStarGrid2D = navigation[place]
	for x in range(58):
		for y in range(44):
			var cell := Vector2i(x, y)
			if not grid.is_point_solid(cell):
				var candidate := Vector2(x * 16 + 8, y * 16 + 8)
				if pos.distance_squared_to(candidate) < distance:
					closest = candidate
					distance = pos.distance_squared_to(candidate)
	return closest


func seed_visitors() -> void:
	rebuild_navigation()
	var starts := [Vector2(328, 552), Vector2(632, 504), Vector2(568, 264), Vector2(824, 488), Vector2(328, 520), Vector2(600, 360)]
	for index in range(6):
		var place := "garden" if index < 4 else "house"
		var look := {"dress": [2, 3, 8, 4, 1, 6][index], "hair": [2, 3, 6, 0, 8, 1][index], "skin": index % SKIN_COLORS.size(), "hairstyle": [4, 8, 6, 3, 2, 1][index], "dress_style": [1, 7, 8, 4, 3, 7][index], "accessory": [6, 0, 2, 4, 3, 0][index], "crown": false}
		visitors.append({"room": place, "pos": nearest_open_point(starts[index], place), "path": PackedVector2Array(), "wait": index * 0.5, "phase": index * 2.0, "speed": 48.0 + index * 4, "look": look, "wave": 0.0})


func update_visitors(delta: float) -> void:
	if navigation_dirty:
		rebuild_navigation()
	for guest in visitors:
		guest.wave = maxf(0, guest.wave - delta)
		if guest.wave > 0:
			continue
		if not guest.path.is_empty():
			var target: Vector2 = guest.path[0]
			var next: Vector2 = guest.pos.move_toward(target, guest.speed * delta)
			if not can_walk(next, guest.room):
				guest.path = PackedVector2Array()
				guest.wait = 0.5
				continue
			guest.pos = next
			guest.phase += delta * 7.0
			if guest.pos.distance_to(target) < 1:
				guest.path.remove_at(0)
				if guest.path.is_empty():
					guest.wait = randf_range(1, 3)
			continue
		guest.wait -= delta
		if guest.wait > 0:
			continue
		var grid: AStarGrid2D = navigation[guest.room]
		var start := Vector2i((guest.pos / 16.0).floor())
		if grid.is_point_solid(start):
			guest.pos = nearest_open_point(guest.pos, guest.room)
			start = Vector2i((guest.pos / 16.0).floor())
		for attempt in range(12):
			var goal := Vector2i(randi_range(4, 54), randi_range(14, 40))
			if grid.is_point_solid(goal):
				continue
			var path := grid.get_point_path(start, goal)
			if path.size() > 3:
				path.remove_at(0)
				guest.path = path
				break
		guest.wait = 1.0


func save_game() -> bool:
	var saved_decorations: Dictionary = decorations.duplicate(true)
	if not held_original.is_empty():
		saved_decorations[room].append(held_original.duplicate())
	var data := {"version": 1, "outfit": outfit, "house_style": house_style, "decorations": saved_decorations, "night": night}
	# Write a complete temporary save first; a failed write leaves the previous save intact.
	var file := FileAccess.open(save_path + ".tmp", FileAccess.WRITE)
	if file == null:
		if is_instance_valid(toast_label):
			notify("Couldn't save. Please check that your save folder is writable.")
		return false
	file.store_string(JSON.stringify(data))
	file.flush()
	var error := file.get_error()
	file.close()
	if error != OK or DirAccess.rename_absolute(save_path + ".tmp", save_path) != OK:
		if is_instance_valid(toast_label):
			notify("Couldn't finish saving. Your previous save is still safe.")
		return false
	return true


func valid_index(value: Variant, count: int) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and float(value) == floorf(float(value)) and int(value) >= 0 and int(value) < count


func load_game() -> void:
	if not FileAccess.file_exists(save_path):
		return
	var file := FileAccess.open(save_path, FileAccess.READ)
	if file == null:
		return
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		return
	var data: Variant = json.data
	if not data is Dictionary or data.get("version") != 1:
		return
	var saved_outfit: Variant = data.get("outfit", {})
	if saved_outfit is Dictionary:
		for key in ["dress", "hair", "skin", "hairstyle", "dress_style", "accessory"]:
			var count: int = {"dress": DRESS_COLORS.size(), "hair": HAIR_COLORS.size(), "skin": SKIN_COLORS.size(), "hairstyle": HAIRSTYLES.size(), "dress_style": DRESS_STYLES.size(), "accessory": ACCESSORIES.size()}[key]
			if valid_index(saved_outfit.get(key), count):
				outfit[key] = int(saved_outfit[key])
		if saved_outfit.get("crown") is bool:
			outfit.crown = saved_outfit.crown
			if not saved_outfit.has("accessory"):
				outfit.accessory = 1 if saved_outfit.crown else 0
	var saved_style: Variant = data.get("house_style", {})
	if saved_style is Dictionary:
		for key in ["floor", "wall"]:
			if valid_index(saved_style.get(key), FLOOR_COLORS.size() if key == "floor" else WALL_COLORS.size()):
				house_style[key] = int(saved_style[key])
	if data.get("night") is bool:
		night = data.night
	var saved_items: Variant = data.get("decorations", {})
	if saved_items is Dictionary:
		var previous_room := room
		for place in ["house", "garden"]:
			if not saved_items.get(place) is Array:
				continue
			room = place
			decorations[place] = []
			for entry in saved_items[place]:
				if not entry is Dictionary or not entry.get("id") is String:
					continue
				var allowed: Array = INDOOR_ITEMS if place == "house" else OUTDOOR_ITEMS
				if entry.id not in allowed or not valid_index(entry.get("turn"), 4):
					continue
				if not (entry.get("x") is float or entry.get("x") is int) or not (entry.get("y") is float or entry.get("y") is int):
					continue
				if not is_finite(float(entry.x)) or not is_finite(float(entry.y)):
					continue
				var paint: Variant = entry.get("color", -1)
				if paint != -1 and not valid_index(paint, DRESS_COLORS.size()):
					continue
				var clean := item(entry.id, float(entry.x), float(entry.y), int(entry.turn), int(paint))
				if can_place(clean, false):
					decorations[place].append(clean)
		room = previous_room
	navigation_dirty = true


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		save_game()
		get_tree().quit()
