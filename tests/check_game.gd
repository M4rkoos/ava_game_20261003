extends SceneTree

const TEST_SAVE := "user://princess_petal_self_check.json"


func _initialize() -> void:
	call_deferred("check_game")


func check_game() -> void:
	create_timer(20).timeout.connect(func(): push_error("Game check did not finish."); quit(1))
	DirAccess.remove_absolute(TEST_SAVE)
	var game = load("res://main.tscn").instantiate()
	game.save_path = TEST_SAVE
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
	assert(game.CATALOG.size() == 64 and game.INDOOR_ITEMS.size() == 32 and game.OUTDOOR_ITEMS.size() == 32)
	assert(game.visitors.size() == 6)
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
	for place in ["garden", "house"]:
		game.room = place
		game.set_mode("decorate")
		game.set_decor_tab("items")
		for page in range(4):
			game.change_page(page, false)
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(3)
			assert(gallery.get_child_count() == (9 if page < 3 else 5))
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
			game.change_page(page, true)
			await process_frame
			var gallery: GridContainer = game.sidebar.get_child(2)
			for option in gallery.get_children():
				assert(option.has_node("Picture") and option.get_meta("picture_kind") == "princess")
	# Old saves without new customization or decoration color fields still load.
	file = FileAccess.open(TEST_SAVE, FileAccess.WRITE)
	file.store_string(JSON.stringify({"version": 1, "outfit": {"dress": 2, "hair": 1, "skin": 0, "hairstyle": 2, "crown": false}, "decorations": {"house": [{"id": "sofa", "x": 464, "y": 304, "turn": 0}]}}))
	file.close()
	game.load_game()
	assert(game.outfit.dress == 2 and game.outfit.accessory == 0)
	assert(game.decorations.house.size() == 1 and game.decorations.house[0].color == -1)
	game.seed_defaults()
	for place in ["garden", "house"]:
		game.room = place
		for value in ["explore", "decorate", "dress"]:
			game.set_mode(value)
			await process_frame
			await process_frame
			var panel: PanelContainer = game.sidebar.get_parent().get_parent()
			assert(panel.position.y + panel.size.y <= 716, "The sidebar must not overlap the footer.")
	game.queue_free()
	await process_frame
	DirAccess.remove_absolute(TEST_SAVE)
	DirAccess.remove_absolute(TEST_SAVE + ".tmp")
	print("PASS: decorating, 64 picture choices, all wardrobe pages, six wandering friends, collision, old/new saves, and UI layouts.")
	quit()
