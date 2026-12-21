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
	"pingpong": {"name": "Ping-pong table", "size": Vector2(128, 80), "solid": true},
	"pool_table": {"name": "Pool table", "size": Vector2(144, 80), "solid": true},
	"pinball": {"name": "Pinball machine", "size": Vector2(48, 64), "solid": true},
	"snack_counter": {"name": "Snack counter", "size": Vector2(112, 48), "solid": true},
	"jukebox": {"name": "Jukebox", "size": Vector2(48, 56), "solid": true},
	"bulletin": {"name": "Community noticeboard", "size": Vector2(80, 32), "solid": true},
	"game_rug": {"name": "Game-night rug", "size": Vector2(128, 96), "solid": false},
	"dartboard": {"name": "Dartboard stand", "size": Vector2(48, 40), "solid": true},
	"balloons": {"name": "Party balloons", "size": Vector2(40, 40), "solid": true},
	"drink_station": {"name": "Drink station", "size": Vector2(96, 48), "solid": true},
	"styling_station": {"name": "Villager styling desk", "size": Vector2(80, 48), "solid": true},
	"icecream_cart": {"name": "Ice-cream cart", "size": Vector2(80, 48), "solid": true},
	"slide": {"name": "Rainbow slide", "size": Vector2(96, 64), "solid": true},
	"seesaw": {"name": "Seesaw", "size": Vector2(112, 40), "solid": true},
	"merry_go_round": {"name": "Merry-go-round", "size": Vector2(96, 96), "solid": true},
	"sandbox": {"name": "Sandbox", "size": Vector2(112, 80), "solid": false},
}
const INDOOR_ITEMS := ["sofa", "bed", "table", "chair", "shelf", "plant", "rug", "lamp", "vanity", "wardrobe", "desk", "piano", "fireplace", "aquarium", "toybox", "teddy", "catbed", "heart_rug", "star_rug", "cloud_rug", "stool", "dining_table", "cupcake_cart", "mirror", "easel", "harp", "globe", "basket", "bathtub", "screen", "crystal", "chandelier"]
const OUTDOOR_ITEMS := ["flowers", "tree", "bench", "fountain", "lantern", "mushrooms", "hedge", "stones", "swing", "gazebo", "birdbath", "birdhouse", "arch", "rosebush", "sunflowers", "lavender", "tulips", "daisies", "pinetree", "appletree", "palm", "wishingwell", "picnic", "beehive", "mailbox", "flags", "tent", "fairydoor", "duckstatue", "wheelbarrow", "vegetablepatch", "campfire"]
const COMMUNITY_ITEMS := ["pingpong", "pool_table", "pinball", "drink_station", "bench", "styling_station", "icecream_cart", "snack_counter", "jukebox", "bulletin", "game_rug", "dartboard", "balloons"] + INDOOR_ITEMS
const PLAYGROUND_ITEMS := ["slide", "seesaw", "merry_go_round", "sandbox"] + OUTDOOR_ITEMS
const ROOMS := ["garden", "house", "community", "playground"]
const GAME_ITEMS := ["pingpong", "pool_table", "pinball"]
const SEATS := {"sofa": 2, "bench": 2, "swing": 2, "chair": 1, "stool": 1, "bed": 1, "picnic": 2, "gazebo": 2}
const CUP_COLORS := ["#ee8db5", "#ed696a", "#f0d16f", "#82b8e9", "#ad8bd8"]
const ICECREAM_COLORS := ["#f5e4bf", "#f0a4c2", "#ab866f", "#a8d2b8", "#b6a5d8"]
const DRESS_COLORS := ["#d979a4", "#a69ada", "#79b9bd", "#edb65d", "#92b887", "#e4a494", "#ed7779", "#77a6de", "#c47dd7", "#e5d6b2", "#55a99d", "#8062ae"]
const HAIR_COLORS := ["#65443b", "#c18749", "#e8c678", "#343345", "#c27682", "#ded2ec", "#983e38", "#eee1bd", "#9b82c2", "#66b1ac", "#687baf", "#e699b7"]
const SKIN_COLORS := ["#f6d5bb", "#e6b48e", "#c68b65", "#956246", "#694532", "#ffe5d2", "#b47757", "#50352e"]
const FLOOR_COLORS := ["#e7c9a0", "#d2b7cb", "#b9c9bd", "#c0d5e7", "#ecc0ae", "#dbcba6", "#baa7cf", "#d2dcc0"]
const WALL_COLORS := ["#f2dce6", "#ddd8ef", "#dbe9dd", "#d5e8f2", "#ffe1ca", "#fcf0ce", "#e5d6f3", "#e8edd1"]
const DRESS_STYLES := ["Ball gown", "Ribbon gown", "Star gown", "Rose ruffles", "Ballet tutu", "Striped gown", "Mermaid gown", "Royal jacket", "Fairy wings"]
const HAIRSTYLES := ["Waves", "Bun", "Braids", "Bob", "Ponytail", "Curls", "Twin buns", "Long hair", "Pixie", "Side braid"]
const ACCESSORIES := ["Flower clip", "Golden crown", "Flower wreath", "Pearl tiara", "Big bow", "Magic hat", "Sun hat", "Bunny ears", "Star halo"]
const PAGE_SIZE := 9
const PET_TYPES := [
	{"id": "dog", "name": "Puppy", "color": 0}, {"id": "cat", "name": "Kitten", "color": 2},
	{"id": "bunny", "name": "Bunny", "color": 1}, {"id": "fox", "name": "Fox", "color": 4},
	{"id": "hamster", "name": "Hamster", "color": 0}, {"id": "hedgehog", "name": "Hedgehog", "color": 3},
	{"id": "turtle", "name": "Turtle", "color": 8}, {"id": "duck", "name": "Duck", "color": 10},
	{"id": "chick", "name": "Chick", "color": 10}, {"id": "owl", "name": "Owl", "color": 3},
	{"id": "parrot", "name": "Parrot", "color": 8}, {"id": "panda", "name": "Panda", "color": 11},
	{"id": "sheep", "name": "Lamb", "color": 1}, {"id": "deer", "name": "Fawn", "color": 0},
	{"id": "pony", "name": "Pony", "color": 3}, {"id": "unicorn", "name": "Unicorn", "color": 11},
	{"id": "dragon", "name": "Baby dragon", "color": 7}, {"id": "axolotl", "name": "Axolotl", "color": 6},
]
const PET_COLORS := ["#d3af84", "#f7edda", "#a4a7b9", "#765f56", "#e7a173", "#534955", "#dfa0b8", "#b5a3d5", "#91bba6", "#94bcdd", "#edcd79", "#f4f4ed"]
const PET_PATTERNS := ["Plain", "Spots", "Stripes", "White socks", "Heart marking", "Star marking"]
const COLLAR_STYLES := ["Classic collar", "Bow collar", "Scarf collar", "Heart name tag", "Star name tag", "Bell collar"]
const PET_NAMES := [{"name": "Blossom", "icon": "garden"}, {"name": "Lovey", "icon": "heart"}, {"name": "Twinkle", "icon": "star"}, {"name": "Luna", "icon": "moon"}, {"name": "Sunny", "icon": "sun"}, {"name": "Royal", "icon": "crown"}]
const PET_NAME_LIMIT := 24
const DEFAULT_OUTFIT := {"dress": 0, "hair": 0, "skin": 0, "hairstyle": 0, "crown": true, "dress_style": 0, "accessory": 1}
const DEFAULT_PET := {"enabled": false, "type": 0, "color": 0, "pattern": 0, "collar_color": 0, "collar_style": 0, "name": "Petal"}
const SLOT_ICONS := ["garden", "star", "moon"]
const VILLAGER_NAMES := ["Poppy", "Lily", "Rose", "Juniper", "Violet", "Daisy", "Coco", "Milo", "Fern", "Sunny"]
const VILLAGER_PAGE_SIZE := 6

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
var outfit := DEFAULT_OUTFIT.duplicate()
var house_style := {"floor": 0, "wall": 0}
var community_style := {"floor": 3, "wall": 3}
var decorations := {"house": [], "garden": [], "community": [], "playground": []}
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
var save_base := SAVE_PATH
var active_slot := 0
var autosave_allowed := true
var save_status_label: Label
var catalog_page := 0
var wardrobe_page := 0
var decor_tab := "items"
var wardrobe_tab := "dress_style"
var paint_index := -1
var visitors: Array[Dictionary] = []
var navigation: Dictionary = {}
var navigation_dirty := true
var pet := DEFAULT_PET.duplicate()
var pet_tab := "type"
var pet_page := 0
var pet_pos := Vector2(480, 448)
var pet_path := PackedVector2Array()
var pet_repath := 0.0
var pet_walk_time := 0.0
var pet_moving := false
var pet_love := 0.0
var pet_name_input: LineEdit
var game_times: Dictionary = {}
var next_cup_color := 0
var villager_profiles: Array[Dictionary] = []
var selected_villager := 0
var villager_tab := "roster"
var villager_page := 0
var villager_name_input: LineEdit
var princess_name := "Princess Petal"
var princess_name_input: LineEdit
var next_icecream_flavor := 0


func _ready() -> void:
	seed_defaults()
	seed_villager_profiles()
	setup_save_slots()
	var loaded := load_game()
	autosave_allowed = loaded or not FileAccess.file_exists(save_path)
	world = Node2D.new()
	world.set_script(WORLD_SCRIPT)
	world.game = self
	add_child(world)
	build_ui()
	seed_visitors()
	if not can_walk(player_pos):
		player_pos = nearest_open_point(player_pos, room)
	reset_pet_position()
	refresh_sidebar()
	if autosave_allowed:
		notify("Welcome, Princess! Your little kingdom is yours to make.")
	else:
		set_mode("saves")
		notify("This save couldn't be opened. Choose another slot, or save a new kingdom.")
	get_tree().auto_accept_quit = false


func seed_defaults() -> void:
	decorations.house = [item("rug", 464, 432), item("sofa", 464, 304), item("table", 464, 432), item("bed", 752, 288), item("shelf", 240, 240), item("plant", 816, 592), item("lamp", 656, 240)]
	decorations.house.append(item("bathtub", 256, 560))
	decorations.garden = [item("flowers", 208, 432), item("flowers", 624, 432), item("bench", 240, 592), item("tree", 112, 544), item("lantern", 592, 336), item("mushrooms", 688, 592)]
	decorations.community = [item("pingpong", 304, 352), item("pool_table", 592, 400), item("pinball", 784, 304), item("snack_counter", 240, 240), item("jukebox", 704, 256), item("bulletin", 464, 272), item("game_rug", 560, 544), item("dartboard", 816, 432), item("balloons", 144, 256), item("sofa", 240, 560), item("table", 240, 464), item("plant", 816, 592)]
	decorations.community.append_array([item("drink_station", 704, 544), item("chair", 400, 528), item("chair", 352, 608), item("chair", 800, 496)])
	decorations.community.append(item("styling_station", 592, 272))
	decorations.community.append(item("icecream_cart", 144, 432))
	decorations.playground = [item("slide", 320, 352), item("seesaw", 640, 352), item("merry_go_round", 464, 528), item("sandbox", 240, 592), item("swing", 704, 560), item("bench", 144, 432), item("tree", 800, 240), item("flags", 464, 240)]
	navigation_dirty = true


func item(id: String, x: float, y: float, rotation: int = 0, paint: int = -1) -> Dictionary:
	return {"id": id, "x": x, "y": y, "turn": rotation, "color": paint}


func _process(delta: float) -> void:
	if mode == "saves":
		is_walking = false
		world.queue_redraw()
		return
	var direction := Vector2.ZERO
	var focus := get_viewport().gui_get_focus_owner()
	if not focus is LineEdit:
		direction.x = float(Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT)) - float(Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT))
		direction.y = float(Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN)) - float(Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP))
	move_princess(direction, delta)
	update_visitors(delta)
	update_pet(delta)
	if room == "garden" and player_pos.distance_to(Vector2(872, 512)) < 60:
		hint_label.text = "Walk right along the path to the community center     •     WASD / arrows  Walk"
	elif room == "garden" and player_pos.distance_to(Vector2(448, 400)) < 70:
		hint_label.text = "Walk up into the door to enter your cottage     •     WASD / arrows  Walk"
	elif room == "playground" and player_pos.y < 220 and absf(player_pos.x - 464) < 85:
		hint_label.text = "Walk up through the gate to the community center     •     WASD / arrows  Walk"
	elif room == "community" and player_pos.y > 610 and absf(player_pos.x - 464) < 85:
		hint_label.text = "Walk down through the door to the community playground     •     WASD / arrows  Walk"
	elif room != "garden" and player_pos.y > 610 and absf(player_pos.x - 464) < 85:
		hint_label.text = "Walk down through the door to step into the garden     •     WASD / arrows  Walk"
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


func move_princess(direction: Vector2, delta: float) -> void:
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
	if mode == "explore":
		if room == "garden" and direction.x > 0 and player_pos.x >= 876 and player_pos.y >= 480 and player_pos.y <= 544:
			switch_room("community")
		elif room == "garden" and direction.y < 0 and Rect2(404, 376, 76, 40).has_point(player_pos):
			switch_room()
		elif room == "playground" and direction.y < 0 and Rect2(420, 144, 88, 48).has_point(player_pos):
			switch_room("community")
		elif room == "community" and direction.y > 0 and player_pos.y > 640 and absf(player_pos.x - 464) < 44:
			switch_room("playground")
		elif room != "garden" and direction.y > 0 and player_pos.y > 640 and absf(player_pos.x - 464) < 44:
			switch_room("garden")


func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo or get_viewport().gui_get_focus_owner() is LineEdit:
		return
	match event.physical_keycode:
		KEY_E:
			if decorations[room].any(func(data): return data.id == "styling_station" and player_pos.distance_to(Vector2(data.x, data.y)) < 80):
				open_villager_styling()
			elif room == "garden" and player_pos.distance_to(Vector2(872, 512)) < 60:
				switch_room("community")
			elif room == "playground" and player_pos.y < 220 and absf(player_pos.x - 464) < 85:
				switch_room("community")
			elif room == "community" and player_pos.y > 610 and absf(player_pos.x - 464) < 85:
				switch_room("playground")
			elif (room == "garden" and player_pos.distance_to(Vector2(448, 400)) < 70) or (room != "garden" and player_pos.y > 610 and absf(player_pos.x - 464) < 85):
				switch_room()
		KEY_B:
			set_mode("decorate" if mode != "decorate" else "explore")
		KEY_C:
			set_mode("dress" if mode != "dress" else "explore")
		KEY_P:
			set_mode("pet" if mode != "pet" else "explore")
		KEY_V:
			open_villager_styling()
		KEY_R:
			rotate_selection()
		KEY_ESCAPE:
			cancel_placement()
			set_mode("explore")
		KEY_Z:
			if event.ctrl_pressed or event.meta_pressed:
				undo_edit()
		KEY_F5:
			save_to_slot(active_slot)
		KEY_F6:
			set_mode("saves" if mode != "saves" else "explore")
		KEY_F9:
			load_slot(active_slot)


func _unhandled_input(event: InputEvent) -> void:
	if mode == "saves":
		return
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
			elif room == "garden" and Rect2(856, 444, 72, 116).has_point(pos):
				switch_room("community")
			elif room == "playground" and Rect2(420, 144, 88, 48).has_point(pos):
				switch_room("community")
			elif room == "community" and Rect2(416, 642, 96, 46).has_point(pos):
				switch_room("playground")
			elif room != "garden" and Rect2(416, 642, 96, 46).has_point(pos):
				switch_room("garden")
			else:
				for data in decorations[room]:
					if data.id == "styling_station" and Rect2(Vector2(data.x - 44, data.y - 75), Vector2(88, 110)).has_point(pos):
						open_villager_styling()
						return
				if pet.enabled and pos.distance_to(pet_pos - Vector2(0, 18)) < 30:
					pet_love = 3.0
				for guest in visitors:
					if guest.room == room and pos.distance_to(guest_draw_position(guest) - Vector2(0, 25)) < 30:
						guest.wave = 3.0


func room_bounds(place: String = "") -> Rect2:
	return Rect2(48, 144, 848, 544) if (room if place.is_empty() else place) in ["garden", "playground"] else Rect2(96, 216, 768, 448)


func fixed_obstacles(place: String = "") -> Array[Rect2]:
	if (room if place.is_empty() else place) != "garden":
		return []
	return [Rect2(112, 165, 384, 218), Rect2(704, 144, 192, 192)]


func protected_paths() -> Array[Rect2]:
	if room == "garden":
		return [Rect2(400, 376, 96, 64), Rect2(864, 472, 32, 80)]
	return [Rect2(420, 144, 88, 48)] if room == "playground" else [Rect2(416, 600, 96, 64)]


func room_items(place: String = "") -> Array:
	return {"garden": OUTDOOR_ITEMS, "house": INDOOR_ITEMS, "community": COMMUNITY_ITEMS, "playground": PLAYGROUND_ITEMS}[room if place.is_empty() else place]


func current_style() -> Dictionary:
	return community_style if room == "community" else house_style


func room_name() -> String:
	return {"garden": "THE ROYAL GARDEN", "house": "PETAL COTTAGE", "community": "COMMUNITY CENTER", "playground": "COMMUNITY PLAYGROUND"}[room]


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
	for doorway in protected_paths():
		if rect.intersects(doorway):
			return false
	if CATALOG[data.id].solid:
		if check_player and rect.grow(14).has_point(player_pos):
			return false
		if check_player and pet.enabled and rect.grow(12).has_point(pet_pos):
			return false
		if check_player:
			for guest in visitors:
				if guest.room == room and (rect.grow(12).has_point(guest.pos) or rect.grow(12).has_point(guest_draw_position(guest))):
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


func switch_room(destination: String = "") -> void:
	if not destination.is_empty() and destination not in ROOMS:
		return
	cancel_placement()
	var previous := room
	room = destination if not destination.is_empty() else ("house" if room == "garden" else "garden")
	catalog_page = 0
	decor_tab = "items"
	player_pos = Vector2(464, 200) if room == "playground" else (Vector2(464, 632) if room != "garden" else (Vector2(872, 512) if previous == "community" else Vector2(448, 416)))
	reset_pet_position()
	location_label.text = room_name()
	refresh_sidebar()
	notify("Welcome to the community playground! Slide, swing, and play." if room == "playground" else ("Welcome to the community center! Make a space for everyone." if room == "community" else ("Home, sweet home." if room == "house" else "A little fresh air and a lot of possibility.")))
	save_game()


func set_mode(value: String) -> void:
	cancel_placement()
	mode = value
	for key in mode_buttons:
		mode_buttons[key].button_pressed = key == mode
	if mode == "pet" and not pet.enabled:
		call_pet()
		return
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
	current_style()[key] = value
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
	if not node.resized.is_connected(layout_picture.bind(node)):
		node.resized.connect(layout_picture.bind(node))
	layout_picture(node)


func layout_picture(node: Button) -> void:
	var art: Node2D = node.get_node_or_null("Picture")
	if not is_instance_valid(art):
		return
	var bounds: Rect2 = art.art_bounds(str(art.picture_value)) if art.picture_kind == "item" else Rect2(-32, -32, 64, 64)
	if art.picture_kind == "princess":
		bounds = Rect2(-28, -83, 56, 98)
	elif art.picture_kind == "pet":
		bounds = Rect2(-42, -75, 84, 92)
	elif art.picture_kind == "slot":
		bounds = Rect2(-72, -84, 144, 108)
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
	for entry in [["explore", "Explore"], ["decorate", "Decorate"], ["dress", "Dress up"], ["pet", "Pets"], ["villagers", "Customize villagers"]]:
		var value: String = entry[0]
		var node := picture_button("icon", {"explore": "walk", "decorate": "paint", "dress": "dress", "pet": "paw", "villagers": "people"}[value], entry[1], open_villager_styling if value == "villagers" else set_mode.bind(value), false, Vector2(92, 56))
		node.toggle_mode = true
		node.button_pressed = value == mode
		row.add_child(node)
		mode_buttons[value] = node
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(spacer)
	night_button = picture_button("icon", "sun" if night else "moon", "Sunrise / Moonlight", toggle_night, false, Vector2(66, 56))
	row.add_child(night_button)
	row.add_child(picture_button("icon", "save", "Save: choose one of three slots", set_mode.bind("saves"), false, Vector2(66, 56)))
	row.add_child(picture_button("icon", "load", "Load: open a saved kingdom", set_mode.bind("saves"), false, Vector2(66, 56)))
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
	location_label = label(room_name(), 12, Color("9f778b"))
	location_label.custom_minimum_size.x = 208
	footer_row.add_child(location_label)
	hint_label = label("", 14)
	hint_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	footer_row.add_child(hint_label)
	save_status_label = label("Auto-save · " + str(active_slot + 1), 12, Color("ab929e"))
	footer_row.add_child(save_status_label)
	toast_label = label("", 15, Color("fffaf5"))
	toast_label.position = Vector2(46, 122)
	toast_label.add_theme_stylebox_override("normal", panel_style(Color("80647e"), 10))
	layer.add_child(toast_label)


func refresh_sidebar() -> void:
	for child in sidebar.get_children():
		sidebar.remove_child(child)
		child.queue_free()
	var travel := HBoxContainer.new()
	travel.add_theme_constant_override("separation", 6)
	sidebar.add_child(travel)
	room_button = picture_button("icon", "garden" if room != "garden" else "house", "Garden" if room != "garden" else "My cottage", switch_room, false, Vector2(102, 48))
	travel.add_child(room_button)
	travel.add_child(picture_button("icon", "community" if room != "community" else "house", "Community center" if room != "community" else "My cottage", switch_room.bind("community" if room != "community" else "house"), false, Vector2(102, 48)))
	travel.add_child(picture_button("icon", "playground", "Community playground (under the center)", switch_room.bind("playground" if room != "playground" else "community"), false, Vector2(102, 48)))
	match mode:
		"decorate":
			build_decorate_panel()
		"dress":
			build_dress_panel()
		"pet":
			build_pet_panel()
		"villagers":
			build_villager_panel()
		"saves":
			build_saves_panel()
		_:
			build_explore_panel()


func paragraph(text: String) -> Label:
	var node := label(text, 15)
	node.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return node


func build_explore_panel() -> void:
	sidebar.add_child(picture_button("icon", "paint", "Decorate", set_mode.bind("decorate"), false, Vector2(276, 116)))
	sidebar.add_child(picture_button("princess", "", "Dress up", set_mode.bind("dress"), false, Vector2(276, 140), outfit))
	sidebar.add_child(picture_button("pet", "", "Choose and customize a pet", set_mode.bind("pet"), false, Vector2(276, 112), pet))
	sidebar.add_child(picture_button("icon", "heart", "Say hello to a friend! Click someone walking around.", func():
		for guest in visitors:
			if guest.room == room:
				guest.wave = 3.0
	, false, Vector2(276, 70)))


func build_decorate_panel() -> void:
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 6)
	sidebar.add_child(tabs)
	var entries := [["items", "pingpong" if room == "community" else ("sofa" if room == "house" else "flowers")], ["color", "palette"]]
	if room not in ["garden", "playground"]:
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
	var ids := room_items()
	if decor_tab == "items":
		for index in range(catalog_page * PAGE_SIZE, mini((catalog_page + 1) * PAGE_SIZE, ids.size())):
			var id: String = ids[index]
			grid.add_child(picture_button("item", id, CATALOG[id].name, select_item.bind(id), selected == id, Vector2(86, 88), {"color": paint_index}))
		add_pages(catalog_page, ceili(ids.size() / float(PAGE_SIZE)), "decor")
	elif decor_tab == "color":
		var sample := selected if not selected.is_empty() else ("pingpong" if room == "community" else ("sofa" if room == "house" else "flowers"))
		for index in range(-1, DRESS_COLORS.size()):
			grid.add_child(picture_button("item", sample, "Original color" if index == -1 else "Color " + str(index + 1), choose_paint.bind(index), paint_index == index, Vector2(86, 72), {"color": index}))
	else:
		var colors: Array = FLOOR_COLORS if decor_tab == "floor" else WALL_COLORS
		for index in range(colors.size()):
			grid.add_child(picture_button("icon", decor_tab, "Color " + str(index + 1), update_style.bind(decor_tab, index), int(current_style()[decor_tab]) == index, Vector2(86, 84), {"index": index}))


func name_entry(value: String, change: Callable, title: String) -> LineEdit:
	var node := LineEdit.new()
	node.text = value
	node.max_length = PET_NAME_LIMIT
	node.placeholder_text = title
	node.tooltip_text = title
	node.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	node.add_theme_font_size_override("font_size", 17)
	node.add_theme_color_override("font_color", Color("66566f"))
	node.add_theme_stylebox_override("normal", panel_style(Color("fffaf5"), 10, Color("d9a7bb")))
	node.add_theme_stylebox_override("focus", panel_style(Color("fffaf5"), 10, Color("805276")))
	node.text_changed.connect(change)
	node.text_submitted.connect(func(_value): node.release_focus())
	node.gui_input.connect(func(event):
		if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
			node.release_focus()
			node.accept_event()
	)
	return node


func update_princess_name(value: String) -> void:
	princess_name = clean_pet_name(value, "Princess Petal")
	save_game()


func build_dress_panel() -> void:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 6)
	sidebar.add_child(row)
	row.add_child(picture_button("icon", "name_tag", "Your name", func(): princess_name_input.grab_focus(), false, Vector2(44, 40)))
	princess_name_input = name_entry(princess_name, update_princess_name, "Your name")
	row.add_child(princess_name_input)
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
		grid.add_child(picture_button("princess", index, wardrobe_tab.capitalize() + " " + str(index + 1), update_outfit.bind(wardrobe_tab, index), current == index, Vector2(86, 92), look))
	add_pages(wardrobe_page, ceili(count / float(PAGE_SIZE)), "dress")


func wardrobe_count() -> int:
	return {"dress_style": DRESS_STYLES.size(), "dress": DRESS_COLORS.size(), "hairstyle": HAIRSTYLES.size(), "hair": HAIR_COLORS.size(), "skin": SKIN_COLORS.size(), "accessory": ACCESSORIES.size()}[wardrobe_tab]


func build_pet_panel() -> void:
	var tabs := GridContainer.new()
	tabs.columns = 4
	tabs.add_theme_constant_override("h_separation", 6)
	tabs.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(tabs)
	for entry in [["type", "paw"], ["color", "palette"], ["pattern", "spots"], ["collar_color", "collar"], ["collar_style", "bow"], ["name", "name_tag"]]:
		tabs.add_child(picture_button("icon", entry[1], str(entry[0]).capitalize(), set_pet_tab.bind(entry[0]), pet_tab == entry[0], Vector2(64, 44)))
	tabs.add_child(picture_button("icon", "call_pet", "Bring my pet here", call_pet, false, Vector2(64, 44)))
	if pet_tab == "name":
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 6)
		sidebar.add_child(row)
		row.add_child(picture_button("icon", "name_tag", "Pet name", func(): pet_name_input.grab_focus(), false, Vector2(48, 44)))
		pet_name_input = name_entry(pet.name, update_pet_name, "Pet name")
		row.add_child(pet_name_input)
		var names := GridContainer.new()
		names.columns = 3
		names.add_theme_constant_override("h_separation", 6)
		names.add_theme_constant_override("v_separation", 6)
		sidebar.add_child(names)
		for choice in PET_NAMES:
			names.add_child(picture_button("icon", choice.icon, choice.name, choose_pet_name.bind(choice.name), pet.name == choice.name, Vector2(86, 92)))
		return
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(grid)
	var count := pet_option_count()
	for index in range(pet_page * PAGE_SIZE, mini((pet_page + 1) * PAGE_SIZE, count)):
		var look: Dictionary = pet.duplicate()
		look[pet_tab] = index
		if pet_tab == "type":
			look.color = PET_TYPES[index].color
		var title: String = PET_TYPES[index].name if pet_tab == "type" else pet_tab.capitalize() + " " + str(index + 1)
		grid.add_child(picture_button("pet", index, title, choose_pet_option.bind(pet_tab, index), int(pet[pet_tab]) == index and pet.enabled, Vector2(86, 82), look))
	add_pages(pet_page, ceili(count / float(PAGE_SIZE)), "pet")


func pet_option_count() -> int:
	return {"type": PET_TYPES.size(), "color": PET_COLORS.size(), "pattern": PET_PATTERNS.size(), "collar_color": DRESS_COLORS.size(), "collar_style": COLLAR_STYLES.size()}[pet_tab]


func set_pet_tab(value: String) -> void:
	pet_tab = value
	pet_page = 0
	refresh_sidebar()


func call_pet() -> void:
	pet.enabled = true
	reset_pet_position()
	pet_love = 3.0
	notify("Your pet is here! Walk and they'll follow you.")
	save_game()
	refresh_sidebar()


func choose_pet_option(key: String, value: Variant) -> void:
	var was_enabled: bool = pet.enabled
	pet[key] = value
	if key != "enabled":
		pet.enabled = true
	if key == "type":
		pet.color = PET_TYPES[int(value)].color
	if not was_enabled or key == "type":
		reset_pet_position()
	pet_love = 2.0 if pet.enabled else 0.0
	save_game()
	refresh_sidebar()


func clean_pet_name(value: String, fallback: String = "Petal") -> String:
	var clean := ""
	for character in value:
		var code := character.unicode_at(0)
		if code >= 32 and code != 127 and code != 0x2028 and code != 0x2029:
			clean += character
	clean = clean.strip_edges().left(PET_NAME_LIMIT)
	return fallback if clean.is_empty() else clean


func update_pet_name(value: String) -> void:
	pet.name = clean_pet_name(value)
	save_game()


func choose_pet_name(value: String) -> void:
	update_pet_name(value)
	refresh_sidebar()


func reset_pet_position() -> void:
	if navigation_dirty:
		rebuild_navigation()
	pet_pos = nearest_open_point(player_pos + Vector2(36, 24), room)
	pet_path = PackedVector2Array()
	pet_repath = 0
	pet_moving = false


func update_pet(delta: float) -> void:
	pet_moving = false
	pet_love = maxf(0, pet_love - delta)
	if not pet.enabled:
		return
	if navigation_dirty:
		rebuild_navigation()
	if pet_pos.distance_to(player_pos) <= 44:
		pet_path = PackedVector2Array()
		return
	pet_repath -= delta
	if pet_repath <= 0:
		pet_repath = 0.35
		var grid: AStarGrid2D = navigation[room]
		var start := Vector2i((pet_pos / 16.0).floor())
		var goal := Vector2i((player_pos / 16.0).floor())
		if not grid.is_in_boundsv(start) or grid.is_point_solid(start):
			pet_pos = nearest_open_point(pet_pos, room)
			start = Vector2i((pet_pos / 16.0).floor())
		if not grid.is_in_boundsv(goal) or grid.is_point_solid(goal):
			goal = Vector2i((nearest_open_point(player_pos, room) / 16.0).floor())
		pet_path = grid.get_point_path(start, goal)
		if not pet_path.is_empty():
			pet_path.remove_at(0)
	if pet_path.is_empty():
		return
	var next := pet_pos.move_toward(pet_path[0], 220.0 * delta)
	if can_walk(next):
		pet_moving = true
		pet_walk_time += delta * 10.0
		pet_pos = next
		if pet_pos.distance_to(pet_path[0]) < 1:
			pet_path.remove_at(0)
	else:
		pet_repath = 0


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


func change_page(value: int, category: String) -> void:
	if category == "villagers":
		villager_page = value
	elif category == "pet":
		pet_page = value
	elif category == "dress":
		wardrobe_page = value
	else:
		catalog_page = value
	refresh_sidebar()


func add_pages(current: int, count: int, category: String) -> void:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 4)
	sidebar.add_child(row)
	row.add_child(picture_button("icon", "prev", "Previous pictures", change_page.bind(posmod(current - 1, count), category), false, Vector2(44, 38)))
	for index in range(count):
		var node := button("●" if index == current else "○", change_page.bind(index, category), index == current)
		node.custom_minimum_size = Vector2(32, 38)
		node.add_theme_font_size_override("font_size", 12)
		for state in ["normal", "hover", "pressed"]:
			var style: StyleBoxFlat = node.get_theme_stylebox(state).duplicate()
			style.content_margin_left = 4
			style.content_margin_right = 4
			node.add_theme_stylebox_override(state, style)
		row.add_child(node)
	row.add_child(picture_button("icon", "next", "More pictures", change_page.bind((current + 1) % count, category), false, Vector2(44, 38)))


func open_villager_styling() -> void:
	villager_tab = "roster"
	villager_page = 0
	set_mode("villagers")


func choose_villager(index: int) -> void:
	selected_villager = index
	villager_tab = "dress_style"
	villager_page = 0
	refresh_sidebar()


func set_villager_tab(value: String) -> void:
	villager_tab = value
	villager_page = 0
	refresh_sidebar()


func update_villager_look(key: String, value: int) -> void:
	var look: Dictionary = villager_profiles[selected_villager].look
	look[key] = value
	if key == "accessory":
		look.crown = value == 1
	for guest in visitors:
		if guest.profile == selected_villager:
			guest.look = look.duplicate()
	save_game()
	refresh_sidebar()


func update_villager_name(value: String) -> void:
	villager_profiles[selected_villager].name = clean_pet_name(value, VILLAGER_NAMES[selected_villager])
	save_game()


func build_villager_panel() -> void:
	if villager_tab == "roster":
		var roster := GridContainer.new()
		roster.columns = 2
		roster.add_theme_constant_override("h_separation", 6)
		roster.add_theme_constant_override("v_separation", 6)
		sidebar.add_child(roster)
		for index in range(villager_profiles.size()):
			var profile: Dictionary = villager_profiles[index]
			roster.add_child(picture_button("princess", index, profile.name, choose_villager.bind(index), false, Vector2(132, 84), profile.look))
		return
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 6)
	sidebar.add_child(row)
	row.add_child(picture_button("icon", "people", "Choose a different villager", open_villager_styling, false, Vector2(44, 40)))
	villager_name_input = name_entry(villager_profiles[selected_villager].name, update_villager_name, "Villager name")
	row.add_child(villager_name_input)
	var tabs := GridContainer.new()
	tabs.columns = 3
	tabs.add_theme_constant_override("h_separation", 6)
	tabs.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(tabs)
	for entry in [["dress_style", "gown"], ["dress", "palette"], ["hairstyle", "hair"], ["hair", "hair_color"], ["skin", "skin"], ["accessory", "crown"]]:
		tabs.add_child(picture_button("icon", entry[1], str(entry[0]).capitalize(), set_villager_tab.bind(entry[0]), villager_tab == entry[0], Vector2(86, 44)))
	var count: int = {"dress_style": DRESS_STYLES.size(), "dress": DRESS_COLORS.size(), "hairstyle": HAIRSTYLES.size(), "hair": HAIR_COLORS.size(), "skin": SKIN_COLORS.size(), "accessory": ACCESSORIES.size()}[villager_tab]
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	sidebar.add_child(grid)
	var current: Dictionary = villager_profiles[selected_villager].look
	for index in range(villager_page * VILLAGER_PAGE_SIZE, mini((villager_page + 1) * VILLAGER_PAGE_SIZE, count)):
		var look := current.duplicate()
		look[villager_tab] = index
		grid.add_child(picture_button("princess", index, villager_tab.capitalize() + " " + str(index + 1), update_villager_look.bind(villager_tab, index), int(current[villager_tab]) == index, Vector2(86, 100), look))
	add_pages(villager_page, ceili(count / float(VILLAGER_PAGE_SIZE)), "villagers")


func seed_villager_profiles() -> void:
	villager_profiles.clear()
	for index in range(10):
		var palette := index % 6
		var look := {"dress": [2, 3, 8, 4, 1, 6][palette], "hair": [2, 3, 6, 0, 8, 1][palette], "skin": index % SKIN_COLORS.size(), "hairstyle": [4, 8, 6, 3, 2, 1][palette], "dress_style": [1, 7, 8, 4, 3, 7][palette], "accessory": [6, 0, 2, 4, 3, 0][palette], "crown": false}
		villager_profiles.append({"name": VILLAGER_NAMES[index], "look": look})


func rebuild_navigation() -> void:
	# ponytail: rebuild tiny room grids after edits; incremental cells if the world grows.
	for place in ROOMS:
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
		clear_guest_activity(guest)
		if not can_walk(guest.pos, guest.room):
			guest.pos = nearest_open_point(guest.pos, guest.room)
	var live_games: Array[String] = []
	for place in ROOMS:
		for data in decorations[place]:
			if data.id in GAME_ITEMS or data.id == "swing":
				live_games.append(game_key(data, place))
	for key in game_times.keys():
		if key not in live_games:
			game_times.erase(key)
	pet_path = PackedVector2Array()
	pet_repath = 0
	if pet.enabled and not can_walk(pet_pos):
		pet_pos = nearest_open_point(pet_pos, room)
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
	var starts := [Vector2(328, 552), Vector2(632, 504), Vector2(568, 264), Vector2(824, 488), Vector2(328, 520), Vector2(600, 360), Vector2(176, 416), Vector2(464, 304), Vector2(720, 528), Vector2(336, 496)]
	for index in range(10):
		var place := "garden" if index < 4 else ("house" if index < 6 else "community")
		var palette := index % 6
		var look: Dictionary = villager_profiles[index].look.duplicate()
		visitors.append({"profile": index, "room": place, "pos": nearest_open_point(starts[index], place), "path": PackedVector2Array(), "wait": index * 0.3, "phase": index * 2.0, "speed": 60.0 + palette * 4, "look": look, "wave": 0.0, "activity": "idle", "task": "wander", "target": {}, "target_slot": 0, "seat": {}, "seat_index": 0, "cup": -1, "icecream": -1, "elapsed": 0.0, "choice": index % 3})


func clear_guest_activity(guest: Dictionary) -> void:
	guest.path = PackedVector2Array()
	guest.activity = "idle"
	guest.task = "wander"
	guest.target = {}
	guest.seat = {}
	guest.elapsed = 0.0
	guest.wait = 0.5


func resource_busy(guest: Dictionary, data: Dictionary, slot: int, seat: bool) -> bool:
	for other in visitors:
		if other == guest or other.room != guest.room:
			continue
		if seat and other.seat == data and other.seat_index == slot:
			return true
		if not seat and other.target == data and other.target_slot == slot:
			return true
	return false


func interaction_point(data: Dictionary, slot: int, task: String, place: String) -> Vector2:
	var size: Vector2 = CATALOG[data.id].size
	var local := Vector2(0, size.y * 0.5 + 22)
	if data.id in SEATS:
		local.x = (slot + 0.5) * size.x / float(SEATS[data.id]) - size.x * 0.5
	elif task == "play" and data.id != "pinball":
		local = Vector2((size.x * 0.5 + 24) * (-1 if slot == 1 else 1), 0)
	var wanted := Vector2(data.x, data.y) + local.rotated(int(data.turn) * PI * 0.5)
	var grid: AStarGrid2D = navigation[place]
	var candidates: Array[Vector2] = [wanted]
	for side in [Vector2(-size.x * 0.5 - 22, 0), Vector2(size.x * 0.5 + 22, 0), Vector2(0, -size.y * 0.5 - 22)]:
		candidates.append(Vector2(data.x, data.y) + side.rotated(int(data.turn) * PI * 0.5))
	for candidate in candidates:
		var cell := Vector2i((candidate / 16.0).floor())
		var closest := Vector2.INF
		var distance := 26.0 * 26.0
		for x in range(cell.x - 2, cell.x + 3):
			for y in range(cell.y - 2, cell.y + 3):
				var point := Vector2i(x, y)
				if grid.is_in_boundsv(point) and not grid.is_point_solid(point):
					var position := grid.get_point_position(point)
					if position.distance_squared_to(candidate) <= distance:
						closest = position
						distance = position.distance_squared_to(candidate)
		if closest.is_finite():
			return closest
	return Vector2.INF


func available_seats(guest: Dictionary) -> Array:
	var choices: Array = []
	for data in decorations[guest.room]:
		if data.id not in SEATS:
			continue
		for slot in range(SEATS[data.id]):
			if not resource_busy(guest, data, slot, true) and interaction_point(data, slot, "sit", guest.room).is_finite():
				choices.append({"data": data, "slot": slot})
	choices.shuffle()
	return choices


func start_guest_route(guest: Dictionary, data: Dictionary, task: String, slot: int = 0) -> bool:
	var goal_pos := interaction_point(data, slot, task, guest.room)
	if not goal_pos.is_finite():
		return false
	var grid: AStarGrid2D = navigation[guest.room]
	var start := Vector2i((guest.pos / 16.0).floor())
	if not grid.is_in_boundsv(start) or grid.is_point_solid(start):
		guest.pos = nearest_open_point(guest.pos, guest.room)
		start = Vector2i((guest.pos / 16.0).floor())
	var path := grid.get_point_path(start, Vector2i((goal_pos / 16.0).floor()))
	if path.is_empty():
		return false
	guest.target = data
	guest.target_slot = slot
	guest.task = task
	guest.activity = "walking"
	guest.elapsed = 0.0
	if task in ["sit", "drink", "eat"]:
		guest.seat = data
		guest.seat_index = slot
	path.remove_at(0)
	guest.path = path
	if path.is_empty():
		guest.pos = goal_pos
		arrive_guest(guest)
	return true


func choose_guest_task(guest: Dictionary, task: String) -> bool:
	if task in ["sit", "drink", "eat"]:
		for seat in available_seats(guest):
			if start_guest_route(guest, seat.data, task, seat.slot):
				return true
	elif task == "play":
		var games: Array = decorations[guest.room].filter(func(data): return data.id in GAME_ITEMS)
		games.shuffle()
		for machine in games:
			for slot in range(2 if machine.id == "pingpong" else 1):
				if not resource_busy(guest, machine, slot, false) and start_guest_route(guest, machine, "play", slot):
					return true
	elif task == "bath":
		for tub in decorations[guest.room]:
			if tub.id == "bathtub" and not resource_busy(guest, tub, 0, false) and start_guest_route(guest, tub, "bath"):
				return true
	elif task in ["fetch", "icecream"]:
		# Reserve a reachable seat before collecting a drink, so nobody drinks standing up.
		for seat in available_seats(guest):
			if not start_guest_route(guest, seat.data, "drink", seat.slot):
				continue
			for station in decorations[guest.room]:
				if station.id == ("drink_station" if task == "fetch" else "icecream_cart") and not resource_busy(guest, station, 0, false) and start_guest_route(guest, station, task):
					return true
			clear_guest_activity(guest)
	return false


func arrive_guest(guest: Dictionary) -> void:
	guest.elapsed = 0.0
	match guest.task:
		"sit":
			guest.activity = "sitting"
			guest.wait = randf_range(7, 12)
		"play":
			guest.activity = "playing"
			guest.wait = randf_range(9, 15)
		"fetch":
			guest.activity = "serving"
			guest.wait = 1.0
		"drink":
			guest.activity = "drinking"
			guest.wait = randf_range(12, 18)
		"bath":
			guest.activity = "bathing"
			guest.wait = randf_range(14, 20)
		"icecream":
			guest.activity = "serving_icecream"
			guest.wait = 1.0
		"eat":
			guest.activity = "eating"
			guest.wait = randf_range(12, 18)
		_:
			guest.activity = "idle"
			guest.wait = randf_range(1, 3)


func guest_draw_position(guest: Dictionary) -> Vector2:
	if guest.activity == "bathing" and guest.target in decorations[guest.room]:
		return Vector2(guest.target.x, guest.target.y)
	if guest.activity not in ["sitting", "drinking", "eating"] or guest.seat not in decorations[guest.room]:
		return guest.pos
	var data: Dictionary = guest.seat
	var size: Vector2 = CATALOG[data.id].size
	var local := Vector2((guest.seat_index + 0.5) * size.x / float(SEATS[data.id]) - size.x * 0.5, 8)
	if data.id == "bed":
		local.y = 35
	if data.id == "swing":
		local += swing_offset(data, guest.room)
	return Vector2(data.x, data.y) + local.rotated(int(data.turn) * PI * 0.5)


func swing_offset(data: Dictionary, place: String = "") -> Vector2:
	var time: float = game_times.get(game_key(data, room if place.is_empty() else place), 0.0)
	return Vector2(sin(time * 1.8) * 8, -absf(sin(time * 1.8)) * 3)


func game_key(data: Dictionary, place: String) -> String:
	return place + ":" + data.id + ":" + str(data.x) + ":" + str(data.y) + ":" + str(data.turn)


func game_animation(data: Dictionary) -> float:
	return float(game_times.get(game_key(data, room), 0.0))


func game_is_playing(data: Dictionary) -> bool:
	return visitors.any(func(guest): return guest.room == room and guest.activity == "playing" and guest.wave <= 0 and guest.target == data and data in decorations[room])


func update_visitors(delta: float) -> void:
	if navigation_dirty:
		rebuild_navigation()
	for guest in visitors:
		guest.wave = maxf(0, guest.wave - delta)
		if guest.wave > 0:
			continue
		if not guest.target.is_empty() and (guest.target not in decorations[guest.room] or (not guest.seat.is_empty() and guest.seat not in decorations[guest.room])):
			clear_guest_activity(guest)
		if guest.activity in ["sitting", "playing", "serving", "drinking", "bathing", "serving_icecream", "eating"]:
			guest.elapsed += delta
			guest.wait -= delta
			if guest.wait <= 0:
				if guest.activity in ["serving", "serving_icecream"]:
					var drink: bool = guest.activity == "serving"
					if drink:
						guest.cup = next_cup_color
						next_cup_color = (next_cup_color + 1) % CUP_COLORS.size()
					else:
						guest.icecream = next_icecream_flavor
						next_icecream_flavor = (next_icecream_flavor + 1) % ICECREAM_COLORS.size()
					if not start_guest_route(guest, guest.seat, "drink" if drink else "eat", guest.seat_index):
						clear_guest_activity(guest)
				else:
					if guest.activity == "drinking":
						guest.cup = -1
					if guest.activity == "eating":
						guest.icecream = -1
					clear_guest_activity(guest)
			continue
		if not guest.path.is_empty():
			var target: Vector2 = guest.path[0]
			var next: Vector2 = guest.pos.move_toward(target, guest.speed * delta)
			if not can_walk(next, guest.room):
				clear_guest_activity(guest)
				continue
			guest.pos = next
			guest.phase += delta * 7.0
			if guest.pos.distance_to(target) < 1:
				guest.path.remove_at(0)
				if guest.path.is_empty():
					arrive_guest(guest)
			continue
		guest.wait -= delta
		if guest.wait > 0:
			continue
		if guest.cup >= 0 and choose_guest_task(guest, "drink"):
			continue
		if guest.icecream >= 0 and choose_guest_task(guest, "eat"):
			continue
		var tasks: Array = ["sit", "play", "fetch", "bath", "icecream"] if guest.room == "community" else ["sit", "bath"]
		var assigned := false
		for offset in range(tasks.size()):
			var choice: int = (guest.choice + offset) % tasks.size()
			if choose_guest_task(guest, tasks[choice]):
				guest.choice = (choice + 1) % tasks.size()
				assigned = true
				break
		if assigned:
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
				guest.activity = "walking"
				guest.task = "wander"
				break
		guest.wait = 1.0
	var advanced: Array[String] = []
	for guest in visitors:
		var resource: Dictionary = {}
		if guest.activity == "playing" and guest.wave <= 0 and guest.target in decorations[guest.room]:
			resource = guest.target
		elif guest.activity in ["sitting", "drinking", "eating"] and guest.wave <= 0 and guest.seat in decorations[guest.room] and guest.seat.id == "swing":
			resource = guest.seat
		if not resource.is_empty():
			var key := game_key(resource, guest.room)
			if key not in advanced:
				game_times[key] = float(game_times.get(key, 0.0)) + delta
				advanced.append(key)


func slot_path(slot: int) -> String:
	return save_base.get_basename() + "_slot_" + str(slot + 1) + ".json"


func slot_preferences_path() -> String:
	return save_base.get_basename() + "_slots.cfg"


func setup_save_slots() -> void:
	# Keep the original save as a backup and migrate it only once.
	if FileAccess.file_exists(save_base) and not FileAccess.file_exists(slot_path(0)):
		var legacy := read_save(save_base)
		if not legacy.is_empty():
			write_save(legacy, slot_path(0))
	var preferences := ConfigFile.new()
	if preferences.load(slot_preferences_path()) == OK:
		var value: Variant = preferences.get_value("saves", "active_slot", 0)
		if valid_index(value, 3):
			active_slot = int(value)
	if not FileAccess.file_exists(slot_path(active_slot)):
		active_slot = 0
	save_path = slot_path(active_slot)


func remember_slot() -> void:
	var preferences := ConfigFile.new()
	preferences.set_value("saves", "active_slot", active_slot)
	preferences.save(slot_preferences_path())
	save_status_label.text = "Auto-save · " + str(active_slot + 1)
	autosave_timer = 0


func save_to_slot(slot: int) -> bool:
	if not valid_index(slot, 3):
		return false
	cancel_placement()
	if slot != active_slot and autosave_allowed and not save_game():
		return false
	if not write_save(save_snapshot(), slot_path(slot)):
		return false
	active_slot = slot
	save_path = slot_path(slot)
	autosave_allowed = true
	remember_slot()
	refresh_sidebar()
	notify("Saved to slot " + str(slot + 1) + ".")
	return true


func load_slot(slot: int) -> bool:
	if not valid_index(slot, 3):
		return false
	var data := read_save(slot_path(slot))
	if data.is_empty() or not data.get("outfit") is Dictionary or not data.get("house_style") is Dictionary or not data.get("decorations") is Dictionary or not data.decorations.get("house") is Array or not data.decorations.get("garden") is Array or (data.decorations.has("community") and not data.decorations.community is Array):
		notify("That slot couldn't be opened. Your current kingdom is still here.")
		return false
	cancel_placement()
	# Save the outgoing kingdom, but don't overwrite the same slot before loading it.
	if slot != active_slot and autosave_allowed and not save_game():
		return false
	reset_kingdom()
	active_slot = slot
	save_path = slot_path(slot)
	load_game(data)
	autosave_allowed = true
	finish_loading()
	notify("Opened slot " + str(slot + 1) + ".")
	return true


func new_slot(slot: int) -> bool:
	if not valid_index(slot, 3) or FileAccess.file_exists(slot_path(slot)):
		return false
	cancel_placement()
	if autosave_allowed and not save_game():
		return false
	# Capture the outgoing kingdom so a failed first write can restore it.
	var previous := save_snapshot()
	var previous_slot := active_slot
	reset_kingdom()
	if not write_save(save_snapshot(), slot_path(slot)):
		load_game(previous)
		active_slot = previous_slot
		finish_loading()
		return false
	active_slot = slot
	save_path = slot_path(slot)
	autosave_allowed = true
	finish_loading()
	notify("A new little kingdom in slot " + str(slot + 1) + "!")
	return true


func reset_kingdom() -> void:
	cancel_placement()
	seed_defaults()
	seed_villager_profiles()
	princess_name = "Princess Petal"
	outfit = DEFAULT_OUTFIT.duplicate()
	pet = DEFAULT_PET.duplicate()
	house_style = {"floor": 0, "wall": 0}
	community_style = {"floor": 3, "wall": 3}
	night = false
	room = "garden"
	player_pos = Vector2(448, 416)
	undo_items = []
	undo_room = ""
	paint_index = -1
	catalog_page = 0
	wardrobe_page = 0
	pet_page = 0
	decor_tab = "items"
	wardrobe_tab = "dress_style"
	pet_tab = "type"
	pet_love = 0
	pet_walk_time = 0
	game_times.clear()
	next_cup_color = 0
	villager_tab = "roster"
	villager_page = 0
	selected_villager = 0
	next_icecream_flavor = 0


func finish_loading() -> void:
	visitors.clear()
	seed_visitors()
	if not can_walk(player_pos):
		player_pos = nearest_open_point(player_pos, room)
	reset_pet_position()
	location_label.text = room_name()
	set_picture(night_button, "icon", "sun" if night else "moon")
	remember_slot()
	# Loading while in dress-up or pet menus should not immediately change the loaded state.
	set_mode("saves")
	world.queue_redraw()


func build_saves_panel() -> void:
	var colors := ["#faedf1", "#f8f0df", "#eee9f7"]
	for slot in range(3):
		var data := read_save(slot_path(slot))
		var exists := FileAccess.file_exists(slot_path(slot))
		var card := PanelContainer.new()
		card.name = "Slot" + str(slot + 1)
		card.add_theme_stylebox_override("panel", panel_style(Color(colors[slot]), 12, Color("b687aa") if slot == active_slot else Color("e8d9dd")))
		sidebar.add_child(card)
		var contents := VBoxContainer.new()
		contents.add_theme_constant_override("separation", 4)
		card.add_child(contents)
		var heading := HBoxContainer.new()
		contents.add_child(heading)
		heading.add_child(picture_button("icon", SLOT_ICONS[slot], "Slot " + str(slot + 1), func(): pass, slot == active_slot, Vector2(38, 32)))
		heading.add_child(label("● ".repeat(slot + 1), 14, Color("a8819d")))
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 6)
		contents.add_child(row)
		var preview := {"empty": data.is_empty(), "outfit": validated_outfit(data.get("outfit"), DEFAULT_OUTFIT), "pet": validated_pet(data.get("pet"), DEFAULT_PET)}
		var open_action: Callable = load_slot.bind(slot) if exists else new_slot.bind(slot)
		row.add_child(picture_button("slot", slot, "Open this kingdom" if exists else "Start a new kingdom", open_action, false, Vector2(110, 92), preview))
		row.add_child(picture_button("icon", "save", "Save here", save_to_slot.bind(slot), false, Vector2(62, 72)))
		var open_button := picture_button("icon", "load" if exists else "new", "Load this save" if exists else "Start a new kingdom", open_action, false, Vector2(62, 72))
		open_button.disabled = exists and data.is_empty()
		row.add_child(open_button)
	sidebar.add_child(picture_button("icon", "walk", "Back to playing", set_mode.bind("explore"), false, Vector2(276, 40)))


func save_snapshot() -> Dictionary:
	var saved_decorations: Dictionary = decorations.duplicate(true)
	if not held_original.is_empty():
		saved_decorations[room].append(held_original.duplicate())
	return {"version": 3, "princess_name": princess_name, "outfit": outfit.duplicate(), "villagers": villager_profiles.duplicate(true), "house_style": house_style.duplicate(), "community_style": community_style.duplicate(), "decorations": saved_decorations, "night": night, "pet": pet.duplicate(), "room": room, "player": {"x": player_pos.x, "y": player_pos.y}}


func save_game() -> bool:
	return write_save(save_snapshot(), save_path) if autosave_allowed else false


func write_save(data: Dictionary, path: String) -> bool:
	# Write a complete temporary save first; a failed write leaves the previous save intact.
	var file := FileAccess.open(path + ".tmp", FileAccess.WRITE)
	if file == null:
		if is_instance_valid(toast_label):
			notify("Couldn't save. Please check that your save folder is writable.")
		return false
	file.store_string(JSON.stringify(data))
	file.flush()
	var error := file.get_error()
	file.close()
	if error != OK or DirAccess.rename_absolute(path + ".tmp", path) != OK:
		if is_instance_valid(toast_label):
			notify("Couldn't finish saving. Your previous save is still safe.")
		return false
	return true


func valid_index(value: Variant, count: int) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and float(value) == floorf(float(value)) and int(value) >= 0 and int(value) < count


func read_save(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return {}
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		return {}
	var data: Variant = json.data
	if not data is Dictionary or not valid_index(data.get("version"), 4) or int(data.version) < 1:
		return {}
	return data


func validated_outfit(saved: Variant, defaults: Dictionary) -> Dictionary:
	var result := defaults.duplicate()
	if saved is Dictionary:
		for key in ["dress", "hair", "skin", "hairstyle", "dress_style", "accessory"]:
			var count: int = {"dress": DRESS_COLORS.size(), "hair": HAIR_COLORS.size(), "skin": SKIN_COLORS.size(), "hairstyle": HAIRSTYLES.size(), "dress_style": DRESS_STYLES.size(), "accessory": ACCESSORIES.size()}[key]
			if valid_index(saved.get(key), count):
				result[key] = int(saved[key])
		if saved.get("crown") is bool:
			result.crown = saved.crown
			if not saved.has("accessory"):
				result.accessory = 1 if saved.crown else 0
	return result


func validated_pet(saved: Variant, defaults: Dictionary) -> Dictionary:
	var result := defaults.duplicate()
	if saved is Dictionary:
		for key in ["type", "color", "pattern", "collar_color", "collar_style"]:
			var count: int = {"type": PET_TYPES.size(), "color": PET_COLORS.size(), "pattern": PET_PATTERNS.size(), "collar_color": DRESS_COLORS.size(), "collar_style": COLLAR_STYLES.size()}[key]
			if valid_index(saved.get(key), count):
				result[key] = int(saved[key])
		if saved.get("enabled") is bool:
			result.enabled = saved.enabled
		if saved.get("name") is String:
			result.name = clean_pet_name(saved.name)
	return result


func load_game(data: Dictionary = {}) -> bool:
	if data.is_empty():
		data = read_save(save_path)
	if data.is_empty():
		return false
	outfit = validated_outfit(data.get("outfit"), outfit)
	if data.get("princess_name") is String:
		princess_name = clean_pet_name(data.princess_name, "Princess Petal")
	var saved_profiles: Variant = data.get("villagers")
	if saved_profiles is Array:
		for index in range(mini(saved_profiles.size(), 10)):
			var profile: Variant = saved_profiles[index]
			if profile is Dictionary:
				villager_profiles[index].look = validated_outfit(profile.get("look"), villager_profiles[index].look)
				if profile.get("name") is String:
					villager_profiles[index].name = clean_pet_name(profile.name, VILLAGER_NAMES[index])
	pet = validated_pet(data.get("pet"), pet)
	var saved_style: Variant = data.get("house_style", {})
	if saved_style is Dictionary:
		for key in ["floor", "wall"]:
			if valid_index(saved_style.get(key), FLOOR_COLORS.size() if key == "floor" else WALL_COLORS.size()):
				house_style[key] = int(saved_style[key])
	var shared_style: Variant = data.get("community_style", {})
	if shared_style is Dictionary:
		for key in ["floor", "wall"]:
			if valid_index(shared_style.get(key), FLOOR_COLORS.size() if key == "floor" else WALL_COLORS.size()):
				community_style[key] = int(shared_style[key])
	if data.get("night") is bool:
		night = data.night
	var saved_items: Variant = data.get("decorations", {})
	if saved_items is Dictionary:
		var previous_room := room
		for place in ROOMS:
			if not saved_items.get(place) is Array:
				continue
			room = place
			decorations[place] = []
			for entry in saved_items[place]:
				if not entry is Dictionary or not entry.get("id") is String:
					continue
				var allowed := room_items(place)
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
	if data.get("version", 1) < 3 and not decorations.community.any(func(entry): return entry.id == "icecream_cart"):
		var previous_room := room
		room = "community"
		var candidates: Array[Vector2] = [Vector2(144, 432)]
		for y in range(240, 592, 32):
			for x in range(144, 816, 32):
				candidates.append(Vector2(x, y))
		for position in candidates:
			var cart := item("icecream_cart", position.x, position.y)
			if can_place(cart, false):
				decorations.community.append(cart)
				break
		room = previous_room
	if data.get("version", 1) < 3 and not decorations.community.any(func(entry): return entry.id == "styling_station"):
		var previous_room := room
		room = "community"
		var candidates: Array[Vector2] = [Vector2(592, 272)]
		for y in range(240, 592, 32):
			for x in range(144, 816, 32):
				candidates.append(Vector2(x, y))
		for position in candidates:
			var station := item("styling_station", position.x, position.y)
			if can_place(station, false):
				decorations.community.append(station)
				break
		room = previous_room
	# Upgrade older centers once; a drink station removed from a version-2 save stays removed.
	if data.get("version") == 1 and not decorations.community.any(func(entry): return entry.id == "drink_station"):
		var previous_room := room
		room = "community"
		var candidates: Array[Vector2] = [Vector2(704, 544)]
		for y in range(240, 592, 32):
			for x in range(144, 816, 32):
				candidates.append(Vector2(x, y))
		for position in candidates:
			var station := item("drink_station", position.x, position.y)
			if can_place(station, false):
				decorations.community.append(station)
				break
		room = previous_room
	if data.get("room") in ROOMS:
		room = data.room
	var saved_player: Variant = data.get("player")
	if saved_player is Dictionary and (saved_player.get("x") is int or saved_player.get("x") is float) and (saved_player.get("y") is int or saved_player.get("y") is float):
		if is_finite(float(saved_player.x)) and is_finite(float(saved_player.y)):
			var position := Vector2(saved_player.x, saved_player.y)
			if can_walk(position):
				player_pos = position
	if not can_walk(player_pos):
		player_pos = Vector2(464, 200) if room == "playground" else (Vector2(464, 632) if room != "garden" else Vector2(448, 416))
	for guest in visitors:
		guest.look = villager_profiles[guest.profile].look.duplicate()
	navigation_dirty = true
	return true


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		save_game()
		get_tree().quit()
