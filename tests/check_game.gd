extends SceneTree

const TEST_BASE := "user://princess_petal_self_check.json"
const TEST_SAVE := "user://princess_petal_self_check_slot_1.json"


func _initialize() -> void:
	call_deferred("check_game")


func check_game() -> void:
	create_timer(20).timeout.connect(func(): push_error("Game check did not finish."); quit(1))
	DirAccess.remove_absolute(TEST_BASE)
	DirAccess.remove_absolute(TEST_SAVE)
	var game = load("res://main.tscn").instantiate()
	game.save_base = TEST_BASE
	for slot in range(3):
		DirAccess.remove_absolute(game.slot_path(slot))
	DirAccess.remove_absolute(game.slot_preferences_path())
	root.add_child(game)
	await process_frame
	await process_frame
	assert(game.can_walk(game.player_pos), "The princess must spawn in an open space.")
	assert(not game.can_walk(Vector2(250, 280)), "The cottage walls must block walking.")
	assert(not game.can_walk(Vector2(780, 220)), "The pond must block walking.")
	assert(game.snap_to_grid(Vector2(321, 359)) == Vector2(336, 368))
	assert(not game.can_place(game.item("tree", 800, 176)), "Trees cannot grow in the pond.")
	assert(not game.can_place(game.item("tree", 560, 176)), "Tall trees must remain inside the canvas.")
	assert(not game.can_place(game.item("bench", 448, 400)), "The garden doorway must remain clear.")
	assert(not game.can_place(game.item("bench", 16, 512)), "Objects cannot be placed beyond the world.")
	assert(game.can_place(game.item("fountain", 624, 560)))
	game.switch_room()
	assert(game.room == "house" and game.can_walk(game.player_pos))
	assert(not game.can_place(game.item("bed", 464, 624)), "The exit must remain clear.")
	assert(not game.can_place(game.item("chair", 464, 304)), "Solid furniture must not overlap.")
	assert(game.can_place(game.item("rug", 464, 304)), "Rugs can go underneath furniture.")
	var rotated: Rect2 = game.item_rect(game.item("bed", 336, 432, 1))
	assert(rotated.size == Vector2(112, 80))
	game.set_mode("decorate")
	game.choose_tool("move")
	var original: Array = game.decorations.house.duplicate(true)
	game.edit_at(Vector2(752, 288))
	assert(game.held_original.id == "bed" and game.decorations.house.size() == original.size() - 1)
	assert(game.save_game(), "Saving while holding an object should work.")
	var saved: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(TEST_SAVE))
	assert(saved.decorations.house.size() == original.size(), "A held object must not vanish from the save.")
	game.cancel_placement()
	assert(game.decorations.house.size() == original.size(), "Cancel must put a picked-up item back.")
	game.choose_tool("move")
	game.edit_at(Vector2(752, 288))
	game.rotate_selection()
	game.edit_at(Vector2(336, 464))
	assert(game.held_original.is_empty() and game.selected.is_empty())
	var moved: Dictionary = game.decorations.house.back()
	assert(moved.id == "bed" and moved.x == 336 and moved.y == 464 and moved.turn == 1)
	game.undo_edit()
	game.select_item("chair")
	game.edit_at(Vector2(595, 499))
	var placed: Dictionary = game.decorations.house.back()
	assert(placed.id == "chair" and placed.x == 592 and placed.y == 496)
	assert(game.decorations.house.size() == original.size() + 1)
	game.undo_edit()
	game.choose_tool("remove")
	game.edit_at(Vector2(752, 288))
	assert(game.decorations.house.size() == original.size() - 1)
	game.undo_edit()
	assert(game.decorations.house.size() == original.size())
	# A saved object at the princess's current position must load, not silently disappear.
	game.decorations.house.append(game.item("chair", 528, 560))
	game.player_pos = Vector2(528, 560)
	game.outfit = {"dress": 4, "hair": 3, "skin": 2, "hairstyle": 2, "crown": false}
	game.house_style = {"floor": 2, "wall": 1}
	game.night = true
	var expected: Dictionary = game.decorations.duplicate(true)
	assert(game.save_game())
	game.seed_defaults()
	game.outfit.dress = 0
	game.house_style.wall = 0
	game.night = false
	game.load_game()
	assert(game.decorations == expected, "All furniture and garden decorations must survive a save/load.")
	assert(game.outfit.dress == 4 and game.outfit.hairstyle == 2 and not game.outfit.crown)
	assert(game.house_style.wall == 1 and game.house_style.floor == 2 and game.night)
	# Bad saves should be ignored safely, including unknown IDs and out-of-range colors.
	var file := FileAccess.open(TEST_SAVE, FileAccess.WRITE)
	file.store_string(JSON.stringify({"version": 1, "outfit": {"dress": 900, "hair": "bad"}, "decorations": {"house": [{"id": "unknown", "x": 300, "y": 300, "turn": 0}, {"id": "bed", "x": "bad", "y": 300, "turn": 0}]}}))
	file.close()
	game.load_game()
	assert(game.outfit.dress == 4 and game.outfit.hair == 3)
	assert(game.decorations.house.is_empty())
	file = FileAccess.open(TEST_SAVE, FileAccess.WRITE)
	file.store_string("not valid JSON")
	file.close()
	game.load_game()
	assert(game.outfit.dress == 4)
	game.seed_defaults()
	assert(game.CATALOG.size() == 80 and game.INDOOR_ITEMS.size() == 32 and game.OUTDOOR_ITEMS.size() == 32 and game.COMMUNITY_ITEMS.size() == 45 and game.PLAYGROUND_ITEMS.size() == 36)
	assert(game.visitors.size() == 10)
	assert(game.villager_profiles.size() == 10)
	var visitor_starts: Array = []
	for guest in game.visitors:
		visitor_starts.append(guest.pos)
		assert(game.can_walk(guest.pos, guest.room))
	for step in range(240):
		game.update_visitors(1.0 / 30.0)
		for guest in game.visitors:
			assert(game.can_walk(guest.pos, guest.room), "Visitors must walk around walls and furniture.")
	var walkers := 0
	for index in range(game.visitors.size()):
		if game.visitors[index].pos.distance_to(visitor_starts[index]) > 20:
			walkers += 1
	assert(walkers >= 4, "Visitors must actually walk, not just stand in the scene.")
	game.visitors[0].wave = 1.0
	var waving_pos: Vector2 = game.visitors[0].pos
	game.update_visitors(0.1)
	assert(game.visitors[0].pos == waving_pos and game.visitors[0].wave > 0, "Friends pause to greet you.")
	# Each catalog page contains real, clickable art; render every new object branch.
	for place in game.ROOMS:
		game.room = place
		game.set_mode("decorate")
		game.set_decor_tab("items")
		var item_count: int = game.room_items().size()
		for page in range(ceili(item_count / 9.0)):
			game.change_page(page, "decor")
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(3)
			assert(gallery.get_child_count() == mini(9, item_count - page * 9))
			for option in gallery.get_children():
				assert(option is Button and option.has_node("Picture") and option.get_meta("picture_kind") == "item")
		game.set_decor_tab("color")
		await process_frame
		assert(game.sidebar.get_child(3).get_child_count() == 13)
	game.room = "house"
	game.paint_index = 8
	game.decorations.house.append(game.item("aquarium", 592, 464, 1, 8))
	game.outfit = {"dress": 11, "hair": 10, "skin": 7, "hairstyle": 9, "dress_style": 8, "accessory": 7, "crown": false}
	game.house_style = {"floor": 7, "wall": 6}
	assert(game.save_game())
	game.seed_defaults()
	game.outfit.dress = 0
	game.load_game()
	assert(game.outfit.dress == 11 and game.outfit.hairstyle == 9 and game.outfit.dress_style == 8 and game.outfit.accessory == 7)
	assert(game.house_style.floor == 7 and game.house_style.wall == 6)
	assert(game.decorations.house.back().id == "aquarium" and game.decorations.house.back().color == 8)
	game.set_mode("dress")
	for category in ["dress_style", "dress", "hairstyle", "hair", "skin", "accessory"]:
		game.set_wardrobe_tab(category)
		var count: int = game.wardrobe_count()
		for page in range(ceili(count / 9.0)):
			game.change_page(page, "dress")
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(3)
			for option in gallery.get_children():
				assert(option.has_node("Picture") and option.get_meta("picture_kind") == "princess")
	# Old saves without new customization or decoration color fields still load.
	file = FileAccess.open(TEST_SAVE, FileAccess.WRITE)
	file.store_string(JSON.stringify({"version": 1, "outfit": {"dress": 2, "hair": 1, "skin": 0, "hairstyle": 2, "crown": false}, "decorations": {"house": [{"id": "sofa", "x": 464, "y": 304, "turn": 0}]}}))
	file.close()
	game.load_game()
	assert(game.outfit.dress == 2 and game.outfit.accessory == 0)
	assert(game.decorations.house.size() == 1 and game.decorations.house[0].color == -1)
	assert(game.decorations.community.size() == 18, "Existing saves get the new community center without changing the cottage.")
	assert(not game.pet.enabled, "Old saves should start without an unchosen pet.")
	game.seed_defaults()
	game.set_mode("pet")
	for category in ["type", "color", "pattern", "collar_color", "collar_style"]:
		game.set_pet_tab(category)
		var count: int = game.pet_option_count()
		for page in range(ceili(count / 9.0)):
			game.change_page(page, "pet")
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(2)
			assert(gallery.get_child_count() == mini(9, count - page * 9))
			for option in gallery.get_children():
				assert(option.has_node("Picture") and option.get_meta("picture_kind") == "pet")
	game.set_pet_tab("type")
	game.change_page(1, "pet")
	game.sidebar.get_child(2).get_child(8).pressed.emit()
	assert(game.pet.type == 17 and game.pet.enabled, "Choosing an animal picture should adopt it.")
	game.choose_pet_option("color", 9)
	game.choose_pet_option("pattern", 4)
	game.choose_pet_option("collar_color", 8)
	game.choose_pet_option("collar_style", 3)
	game.update_pet_name("  Mochi ✨\n\t  ")
	assert(game.pet.name == "Mochi ✨")
	assert(game.clean_pet_name("\n\t") == "Petal")
	assert(game.clean_pet_name("abcdefghijklmnopqrstuvwxyz").length() == 24)
	var expected_pet: Dictionary = game.pet.duplicate()
	assert(game.save_game())
	game.pet = {"enabled": false, "type": 0, "color": 0, "pattern": 0, "collar_color": 0, "collar_style": 0, "name": "Petal"}
	game.load_game()
	assert(game.pet == expected_pet, "The pet's type, appearance, collar, and name must all survive saving.")
	file = FileAccess.open(TEST_SAVE, FileAccess.WRITE)
	file.store_string(JSON.stringify({"version": 1, "pet": {"type": 999, "color": -1, "pattern": "bad", "collar_color": 1000, "collar_style": false, "enabled": "yes", "name": 55}}))
	file.close()
	game.load_game()
	assert(game.pet == expected_pet, "Invalid pet data must not break the saved appearance.")
	# Reuse the native room navigation to follow around solid objects, in either room.
	for place in ["garden", "house"]:
		game.room = place
		game.navigation_dirty = true
		game.player_pos = Vector2(648, 520) if place == "garden" else Vector2(592, 304)
		game.pet_pos = Vector2(264, 520) if place == "garden" else Vector2(336, 304)
		for step in range(240):
			game.update_pet(1.0 / 30.0)
			assert(game.can_walk(game.pet_pos), "Pets must not walk through furniture or the pond.")
		assert(game.pet_pos.distance_to(game.player_pos) <= 44, "The pet should catch up with the princess.")
	game.switch_room()
	assert(game.room == "garden" and game.can_walk(game.pet_pos))
	assert(game.pet_pos.distance_to(game.player_pos) < 60, "Pets should come with you through the door.")
	game.pet_pos = Vector2(632, 552)
	assert(game.can_place(game.item("fountain", 624, 560), false))
	assert(not game.can_place(game.item("fountain", 624, 560)), "Furniture cannot be placed on your pet.")
	game.choose_pet_option("enabled", false)
	var resting_pos: Vector2 = game.pet_pos
	game.update_pet(1.0)
	assert(game.pet_pos == resting_pos)
	game.choose_pet_option("enabled", true)
	game.set_mode("pet")
	var chosen_pet: Dictionary = game.pet.duplicate()
	game.choose_pet_option("enabled", false)
	game.set_mode("explore")
	game.set_mode("pet")
	assert(game.pet == chosen_pet, "Opening the pet picker must bring back the chosen pet without changing its look or name.")
	game.pet_pos = Vector2(264, 520)
	var bring_here: Button = game.sidebar.get_child(1).get_child(6)
	bring_here.pressed.emit()
	assert(game.pet.enabled and game.pet_pos.distance_to(game.player_pos) < 60)
	game.sidebar.get_child(1).get_child(6).pressed.emit()
	assert(game.pet == chosen_pet, "Calling a pet twice must not hide it or change its customization.")
	saved = JSON.parse_string(FileAccess.get_file_as_string(TEST_SAVE))
	assert(saved.pet.enabled and saved.pet.name == chosen_pet.name, "Reactivated pets must stay visible after saving.")
	game.set_pet_tab("name")
	await process_frame
	game.pet_name_input.grab_focus()
	var princess_before_typing: Vector2 = game.player_pos
	var key := InputEventKey.new()
	key.keycode = KEY_W
	key.physical_keycode = KEY_W
	key.pressed = true
	Input.parse_input_event(key)
	game._process(0.05)
	assert(game.player_pos == princess_before_typing, "Typing a pet name must not move the princess.")
	key = key.duplicate()
	key.pressed = false
	Input.parse_input_event(key)
	key.physical_keycode = KEY_P
	key.pressed = true
	game._unhandled_key_input(key)
	assert(game.mode == "pet", "Typing letters must not activate gameplay shortcuts.")
	game.pet_name_input.text = "Cocoa"
	game.pet_name_input.text_changed.emit("Cocoa")
	assert(game.pet.name == "Cocoa")
	game.choose_pet_name("Blossom")
	assert(game.pet.name == "Blossom" and game.pet_name_input.text == "Blossom")
	game.pet_name_input.release_focus()
	Input.flush_buffered_events()
	game.set_mode("explore")
	game.player_pos = Vector2(448, 480)
	game.mode_buttons["explore"].grab_focus()
	var arrow := InputEventKey.new()
	arrow.keycode = KEY_RIGHT
	arrow.physical_keycode = KEY_RIGHT
	arrow.pressed = true
	Input.parse_input_event(arrow)
	Input.flush_buffered_events()
	print("PRE pressed=", Input.is_physical_key_pressed(KEY_RIGHT), " focus=", game.get_viewport().gui_get_focus_owner(), " mode=", game.mode, " room=", game.room, " pos=", game.player_pos)
	game._process(0.05)
	print("POST pos=", game.player_pos, " pressed=", Input.is_physical_key_pressed(KEY_RIGHT), " mode=", game.mode, " focus=", game.get_viewport().gui_get_focus_owner())
	assert(game.player_pos.x > 448 and game.player_pos.y == 480, "Arrow keys must walk the princess even while a UI button has focus.")
	arrow = arrow.duplicate()
	arrow.pressed = false
	Input.parse_input_event(arrow)
	Input.flush_buffered_events()
	for place in game.ROOMS:
		game.room = place
		for value in ["explore", "decorate", "dress", "pet", "villagers", "saves"]:
			game.set_mode(value)
			await process_frame
			await process_frame
			var panel: PanelContainer = game.sidebar.get_parent().get_parent()
			assert(panel.position.y + panel.size.y <= 716, "The sidebar must not overlap the footer.")
	# The real garden walkway leads to a shared, editable room and keeps both exits open.
	game.set_mode("explore")
	game.room = "garden"
	game.player_pos = Vector2(872, 512)
	assert(not game.can_place(game.item("flowers", 880, 512)), "Keep the community walkway exit clear.")
	var enter := InputEventKey.new()
	enter.physical_keycode = KEY_E
	enter.keycode = KEY_E
	enter.pressed = true
	game._unhandled_key_input(enter)
	assert(game.room == "community" and game.can_walk(game.player_pos) and game.can_walk(game.pet_pos))
	assert(game.visitors.filter(func(guest): return guest.room == "community").size() == 4)
	assert(game.room_items().find("bench") < 9, "Benches should be easy to find on the community menu's first page.")
	assert(not game.can_place(game.item("pool_table", 464, 624)), "The shared building's exit must stay open.")
	var cottage_palette: Dictionary = game.house_style.duplicate()
	game.update_style("floor", 7)
	assert(game.community_style.floor == 7 and game.house_style == cottage_palette)
	game.set_mode("decorate")
	var editing_guest := 0
	for guest in game.visitors:
		if guest.room == "community":
			game.clear_guest_activity(guest)
			guest.pos = Vector2(128 + editing_guest * 16, 632)
			editing_guest += 1
	game.set_decor_tab("items")
	game.catalog_page = 0
	game.refresh_sidebar()
	game.sidebar.get_child(3).get_child(4).pressed.emit()
	assert(game.selected == "bench", "The first-page bench picture must actually select a bench.")
	game.edit_at(Vector2(656, 592))
	assert(game.decorations.community.any(func(data): return data.id == "bench" and data.x == 656 and data.y == 592))
	game.choose_tool("move")
	game.edit_at(Vector2(304, 352))
	assert(game.held_original.id == "pingpong")
	game.edit_at(Vector2(272, 624))
	assert(game.held_original.is_empty())
	assert(game.decorations.community.any(func(data): return data.id == "pingpong" and data.x == 272 and data.y == 624))
	game.choose_tool("remove")
	game.edit_at(Vector2(784, 304))
	assert(not game.decorations.community.any(func(data): return data.id == "pinball"))
	game.undo_edit()
	assert(game.decorations.community.any(func(data): return data.id == "pinball"))
	game.choose_tool("remove")
	game.edit_at(Vector2(784, 304))
	assert(game.decorations.community.any(func(data): return data.id == "pool_table"))
	game.switch_room("garden")
	assert(game.player_pos == Vector2(872, 512))
	game.set_mode("explore")
	game.move_princess(Vector2.RIGHT, 0.05)
	assert(game.room == "community", "Walking off the garden path should enter the center without reading a prompt.")
	# The community playground sits under the community center: down from its door, up through the gate.
	game.switch_room("community")
	game.set_mode("explore")
	game.player_pos = Vector2(464, 632)
	game.move_princess(Vector2.DOWN, 0.08)
	assert(game.room == "playground" and game.can_walk(game.player_pos), "Walking down from the center should enter the playground below it.")
	assert(game.room_items().find("slide") >= 0 and game.can_place(game.item("slide", 464, 400)))
	assert(not game.can_place(game.item("bench", 464, 168)), "The playground gate back up must stay clear.")
	game.move_princess(Vector2.UP, 0.1)
	assert(game.room == "community" and game.can_walk(game.player_pos), "Walking up through the gate should return to the center.")
	assert(game.save_game())
	game.seed_defaults()
	game.load_game()
	assert(game.decorations.playground.any(func(data): return data.id == "slide"), "Playground decorations must survive save/load.")
	game.switch_room("house")
	game.set_mode("explore")
	game.player_pos = Vector2(464, 632)
	game.move_princess(Vector2.DOWN, 0.08)
	assert(game.room == "garden", "Walking down through the door should exit to the garden without pressing E.")
	game.player_pos = Vector2(448, 424)
	game.move_princess(Vector2.UP, 0.08)
	assert(game.room == "house", "Walking up into the cottage door should enter the cottage without clicking.")
	game.switch_room("garden")
	# Ten individually editable villagers, with live changes that don't interrupt activities.
	for index in range(10):
		game.open_villager_styling()
		var roster: GridContainer = game.sidebar.get_child(1)
		assert(roster.get_child_count() == 10)
		roster.get_child(index).pressed.emit()
		assert(game.selected_villager == index and game.villager_tab == "dress_style")
		game.update_villager_look("dress", index % game.DRESS_COLORS.size())
		game.update_villager_name("Friend " + str(index + 1))
		assert(game.villager_profiles[index].name == "Friend " + str(index + 1))
		assert(game.visitors[index].look.dress == index % game.DRESS_COLORS.size())
	game.choose_villager(6)
	var activity_before: String = game.visitors[6].activity
	game.update_villager_look("hairstyle", 9)
	game.update_villager_look("skin", 7)
	game.update_villager_look("accessory", 7)
	assert(game.visitors[6].activity == activity_before and game.visitors[6].look.hairstyle == 9)
	for tab in ["dress_style", "dress", "hairstyle", "hair", "skin", "accessory"]:
		game.set_villager_tab(tab)
		for page in range(2):
			game.change_page(page, "villagers")
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(3)
			assert(gallery.get_child_count() > 0)
			for option in gallery.get_children():
				assert(option.get_meta("picture_kind") == "princess")
	game.villager_name_input.grab_focus()
	var before_naming: Vector2 = game.player_pos
	game._process(0.1)
	assert(game.player_pos == before_naming)
	game.villager_name_input.release_focus()
	game.set_mode("explore")
	game.switch_room("community")
	var desk: Dictionary = game.decorations.community.filter(func(data): return data.id == "styling_station")[0]
	game.player_pos = Vector2(desk.x, desk.y + 56)
	game._unhandled_key_input(enter)
	assert(game.mode == "villagers" and game.villager_tab == "roster", "The community styling desk must open the roster.")
	game.set_mode("dress")
	game.princess_name_input.text = "Princess Ava"
	game.princess_name_input.text_changed.emit("Princess Ava")
	assert(game.princess_name == "Princess Ava")
	game.princess_name_input.grab_focus()
	var before_princess_naming: Vector2 = game.player_pos
	game._process(0.1)
	assert(game.player_pos == before_princess_naming)
	game.princess_name_input.release_focus()
	var original_profile: Dictionary = game.villager_profiles[0].duplicate(true)
	game.load_game({"version": 3, "villagers": [{"name": "\n\t", "look": {"skin": 999, "hair": "bad"}}, false]})
	assert(game.villager_profiles.size() == 10 and game.villager_profiles[0].name == "Poppy")
	assert(game.villager_profiles[0].look.skin == original_profile.look.skin and game.villager_profiles[0].look.hair == original_profile.look.hair)
	game.load_game({"version": 3, "villagers": [original_profile]})
	# Three independent kingdoms: save, copy, create, load, and keep autosaves isolated.
	game.set_mode("explore")
	game.room = "house"
	game.player_pos = Vector2(600, 480)
	game.outfit.dress = 4
	game.pet.name = "Micah"
	game.pet.enabled = true
	game.house_style.floor = 2
	game.update_princess_name("Ava")
	game.choose_villager(0)
	game.update_villager_name("Flower Friend")
	game.update_villager_look("dress", 9)
	assert(game.save_to_slot(0))
	var kingdom_one: Dictionary = game.read_save(game.slot_path(0))
	assert(game.save_to_slot(1))
	assert(game.active_slot == 1 and game.save_path == game.slot_path(1))
	game.outfit.dress = 8
	game.pet.name = "Luna"
	game.house_style.floor = 6
	game.decorations.community = game.decorations.community.filter(func(data): return data.id != "pingpong")
	game.community_style.floor = 5
	game.update_princess_name("Nova")
	game.update_villager_name("Moon Friend")
	game.update_villager_look("dress", 11)
	assert(game.save_game())
	assert(game.read_save(game.slot_path(0)) == kingdom_one, "Autosaving slot two must not change slot one.")
	var kingdom_two: Dictionary = game.read_save(game.slot_path(1))
	assert(game.new_slot(2))
	assert(game.active_slot == 2 and game.outfit == game.DEFAULT_OUTFIT and not game.pet.enabled)
	assert(game.room == "garden" and game.house_style.floor == 0)
	assert(game.princess_name == "Princess Petal")
	assert(game.villager_profiles[0].name == "Poppy")
	assert(game.decorations.community.any(func(data): return data.id == "pinball") and game.community_style.floor == 3)
	assert(game.read_save(game.slot_path(0)) == kingdom_one and game.read_save(game.slot_path(1)) == kingdom_two)
	assert(not game.new_slot(0), "New must never erase an occupied slot.")
	assert(game.load_slot(0))
	assert(game.pet.name == "Micah" and game.pet.enabled and game.outfit.dress == 4 and game.house_style.floor == 2)
	assert(game.room == "house" and game.player_pos == Vector2(600, 480))
	assert(game.princess_name == "Ava")
	assert(game.villager_profiles[0].name == "Flower Friend" and game.visitors[0].look.dress == 9)
	assert(game.community_style.floor == 7 and game.decorations.community.any(func(data): return data.id == "pingpong" and data.x == 272))
	assert(game.decorations.community.any(func(data): return data.id == "bench" and data.x == 656), "Community benches must survive save/load.")
	assert(not game.decorations.community.any(func(data): return data.id == "pinball"), "Deleted machines must stay deleted after loading.")
	assert(game.undo_room.is_empty() and game.held_original.is_empty() and game.can_walk(game.pet_pos))
	game.outfit.dress = 11
	assert(game.load_slot(0))
	assert(game.outfit.dress == 4, "Loading the current slot must not overwrite it before restoring it.")
	assert(game.load_slot(1))
	assert(game.pet.name == "Luna" and game.outfit.dress == 8 and game.house_style.floor == 6)
	assert(game.princess_name == "Nova")
	assert(game.villager_profiles[0].name == "Moon Friend" and game.visitors[0].look.dress == 11)
	assert(game.community_style.floor == 5 and not game.decorations.community.any(func(data): return data.id == "pingpong"))
	# A bad or empty save must leave both the active slot and the live kingdom untouched.
	var live_before: Dictionary = game.save_snapshot()
	file = FileAccess.open(game.slot_path(2), FileAccess.WRITE)
	file.store_string("not JSON")
	file.close()
	assert(not game.load_slot(2))
	assert(game.active_slot == 1 and game.save_snapshot() == live_before)
	assert(not game.load_slot(-1) and not game.save_to_slot(3))
	assert(game.save_snapshot() == live_before)
	game.set_mode("saves")
	await process_frame
	var position_before_menu: Vector2 = game.player_pos
	game._process(20.0)
	assert(game.player_pos == position_before_menu and game.read_save(game.slot_path(1)) == kingdom_two, "The save menu must pause movement and autosaving.")
	assert(game.sidebar.get_node("Slot1").find_children("Picture", "Node2D", true, false).size() == 4)
	# Startup remembers the last slot, while a legacy save migrates once and stays backed up.
	game.active_slot = 0
	game.setup_save_slots()
	assert(game.active_slot == 1)
	assert(game.load_game() and game.pet.name == "Luna")
	var migration_base := "user://princess_petal_migration_check.json"
	var previous_base: String = game.save_base
	game.save_base = migration_base
	for slot in range(3):
		DirAccess.remove_absolute(game.slot_path(slot))
	DirAccess.remove_absolute(game.slot_preferences_path())
	assert(game.write_save(kingdom_one, migration_base))
	game.setup_save_slots()
	assert(game.active_slot == 0 and game.read_save(game.slot_path(0)) == kingdom_one)
	assert(game.read_save(migration_base) == kingdom_one, "Keep the original save as a migration backup.")
	assert(game.write_save(kingdom_two, game.slot_path(0)))
	game.setup_save_slots()
	assert(game.read_save(game.slot_path(0)) == kingdom_two, "Migration must never overwrite a newer slot one.")
	# Exercise actual activity cycles, exclusive seats, all game machines, and all five cups.
	game.seed_defaults()
	game.visitors.clear()
	game.seed_visitors()
	game.room = "community"
	game.game_times.clear()
	game.next_cup_color = 0
	seed(42)
	var seen_games: Dictionary = {}
	var seen_cups: Dictionary = {}
	var seen_seated := false
	var seen_serving := false
	var seen_bathing := false
	var seen_icecream: Dictionary = {}
	for step in range(1500):
		game.update_visitors(0.1)
		var reserved: Dictionary = {}
		for guest in game.visitors:
			assert(game.can_walk(guest.pos, guest.room))
			if not guest.seat.is_empty():
				var seat_claim: String = game.game_key(guest.seat, guest.room) + ":" + str(guest.seat_index)
				assert(not reserved.has(seat_claim), "Two villagers cannot reserve the same seat.")
				reserved[seat_claim] = true
			if guest.activity == "serving":
				seen_serving = true
				assert(guest.target.id == "drink_station" and not guest.seat.is_empty())
			if guest.activity == "drinking":
				assert(guest.cup >= 0 and guest.cup < 5 and guest.seat.id in game.SEATS)
				assert(guest.seat in game.decorations[guest.room], "A drinker must be seated on real furniture.")
				seen_cups[guest.cup] = true
			if guest.activity == "bathing":
				assert(guest.target.id == "bathtub")
				seen_bathing = true
			if guest.activity == "eating":
				assert(guest.icecream >= 0 and guest.icecream < 5 and guest.seat in game.decorations[guest.room])
				seen_icecream[guest.icecream] = true
			if guest.activity == "sitting":
				seen_seated = true
			if guest.activity == "playing":
				assert(guest.target.id in game.GAME_ITEMS and guest.target in game.decorations[guest.room])
				seen_games[guest.target.id] = true
	assert(seen_seated and seen_serving and seen_cups.size() == 5 and seen_games.size() == 3, "Villagers must sit, collect drinks, sip all cup colors, and play every game.")
	assert(seen_bathing and seen_icecream.size() == 5, "Villagers must use bathtubs and eat every ice-cream flavor.")
	# Empty machines freeze in place; animations start only after a player arrives.
	for guest in game.visitors:
		game.clear_guest_activity(guest)
		guest.wait = 100
	var pong: Dictionary = game.decorations.community.filter(func(data): return data.id == "pingpong")[0]
	var frozen: float = game.game_animation(pong)
	game.update_visitors(0.2)
	assert(not game.game_is_playing(pong) and game.game_animation(pong) == frozen)
	var player: Dictionary = game.visitors[6]
	assert(game.start_guest_route(player, pong, "play"))
	game.update_visitors(0.1)
	if player.activity == "walking":
		assert(game.game_animation(pong) == frozen, "Walking toward a table is not playing it yet.")
	for step in range(200):
		game.update_visitors(0.05)
		if player.activity == "playing":
			break
	assert(player.activity == "playing" and game.game_is_playing(pong))
	var before_play: float = game.game_animation(pong)
	game.update_visitors(0.2)
	assert(game.game_animation(pong) > before_play)
	game.decorations.community.erase(pong)
	game.navigation_dirty = true
	game.update_visitors(0.1)
	assert(player.activity != "playing" and not game.game_is_playing(pong), "Deleting a game ends its activity immediately.")
	# Every place intended for sitting works, including rotated furniture.
	for id in game.SEATS:
		var place := "garden" if id in game.OUTDOOR_ITEMS else "house"
		game.visitors.clear()
		game.seed_visitors()
		var sitter: Dictionary = game.visitors[0 if place == "garden" else 4]
		var seat: Dictionary = game.item(id, 592, 496, 1)
		game.decorations[place] = [seat]
		game.navigation_dirty = true
		game.rebuild_navigation()
		for guest in game.visitors:
			guest.wait = 100
		assert(game.choose_guest_task(sitter, "sit"), "Reachable seating must be usable: " + id)
		for step in range(250):
			game.update_visitors(0.05)
			if sitter.activity == "sitting":
				break
		assert(sitter.activity == "sitting" and sitter.seat == seat)
		assert(game.item_rect(seat).has_point(game.guest_draw_position(sitter)))
		if id == "swing":
			var before_swing: Vector2 = game.guest_draw_position(sitter)
			game.update_visitors(0.2)
			assert(game.guest_draw_position(sitter) != before_swing, "A seated villager should actually swing back and forth.")
			game.clear_guest_activity(sitter)
			sitter.wait = 100
			var stopped: Vector2 = game.swing_offset(seat, place)
			game.update_visitors(0.2)
			assert(game.swing_offset(seat, place) == stopped, "An empty swing must stop moving.")
		game.decorations[place] = []
		game.navigation_dirty = true
		game.update_visitors(0.1)
		assert(sitter.activity != "sitting", "Deleting or moving a seat must stand its occupant up.")
	game.seed_defaults()
	game.visitors.clear()
	game.seed_visitors()
	game.room = "community"
	# A room without seats cannot serve drinks to standing villagers.
	game.decorations.community = [game.item("drink_station", 592, 432)]
	game.navigation_dirty = true
	game.rebuild_navigation()
	assert(not game.choose_guest_task(game.visitors[6], "fetch"))
	assert(not game.choose_guest_task(game.visitors[6], "icecream"))
	game.seed_defaults()
	game.visitors.clear()
	game.seed_visitors()
	for guest in game.visitors:
		guest.wait = 100
	var bather: Dictionary = game.visitors[4]
	var tub: Dictionary = game.decorations.house.filter(func(data): return data.id == "bathtub")[0]
	assert(game.start_guest_route(bather, tub, "bath"))
	for step in range(200):
		game.update_visitors(0.05)
		if bather.activity == "bathing":
			break
	assert(bather.activity == "bathing" and game.guest_draw_position(bather) == Vector2(tub.x, tub.y))
	game.decorations.house.erase(tub)
	game.navigation_dirty = true
	game.update_visitors(0.1)
	assert(bather.activity != "bathing", "Removing a bathtub must end the bath safely.")
	var fence_swing: Dictionary = game.item("swing", 656, 624)
	game.decorations.garden = [fence_swing]
	game.navigation_dirty = true
	game.rebuild_navigation()
	assert(game.start_guest_route(game.visitors[0], fence_swing, "sit"), "Swings against a fence need a side approach.")
	# Upgrade old saves once, and respect a drink station deleted in a newer save.
	game.seed_defaults()
	var older: Dictionary = game.save_snapshot()
	older.version = 1
	older.decorations.community = older.decorations.community.filter(func(data): return data.id != "drink_station")
	game.load_game(older)
	assert(game.decorations.community.any(func(data): return data.id == "drink_station"))
	var newer: Dictionary = game.save_snapshot()
	newer.decorations.community = newer.decorations.community.filter(func(data): return data.id != "drink_station")
	game.load_game(newer)
	assert(not game.decorations.community.any(func(data): return data.id == "drink_station"))
	var old_boutique: Dictionary = game.save_snapshot()
	old_boutique.version = 2
	old_boutique.decorations.community = old_boutique.decorations.community.filter(func(data): return data.id != "styling_station")
	game.load_game(old_boutique)
	assert(game.decorations.community.any(func(data): return data.id == "styling_station"))
	var new_boutique: Dictionary = game.save_snapshot()
	new_boutique.decorations.community = new_boutique.decorations.community.filter(func(data): return data.id != "styling_station")
	game.load_game(new_boutique)
	assert(not game.decorations.community.any(func(data): return data.id == "styling_station"))
	for slot in range(3):
		DirAccess.remove_absolute(game.slot_path(slot))
	DirAccess.remove_absolute(game.slot_preferences_path())
	DirAccess.remove_absolute(migration_base)
	game.save_base = previous_base
	for slot in range(3):
		DirAccess.remove_absolute(game.slot_path(slot))
		DirAccess.remove_absolute(game.slot_path(slot) + ".tmp")
	DirAccess.remove_absolute(game.slot_preferences_path())
	game.queue_free()
	await process_frame
	DirAccess.remove_absolute(TEST_SAVE)
	DirAccess.remove_absolute(TEST_SAVE + ".tmp")
	print("PASS: ten named/customizable villagers, princess naming, styling desk, baths, swings, ice cream, straw drinks, benches, games, save slots, and migration.")
	quit()
