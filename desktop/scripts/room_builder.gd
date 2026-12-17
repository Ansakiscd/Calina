extends Node3D
## Builds a rectangular room with ceiling panel lamps.

const ROOM_WIDTH := 12.0
const ROOM_DEPTH := 8.0
const ROOM_HEIGHT := 3.2

func _ready() -> void:
	_build_room()
	_build_ceiling_lamps()
	_add_fill_lights()


func _build_room() -> void:
	var wall_mat := StandardMaterial3D.new()
	wall_mat.albedo_color = Color("9a958c")
	wall_mat.roughness = 0.92

	var floor_mat := StandardMaterial3D.new()
	floor_mat.albedo_color = Color("7a7266")
	floor_mat.roughness = 0.85

	var ceiling_mat := StandardMaterial3D.new()
	ceiling_mat.albedo_color = Color("b8b3ab")
	ceiling_mat.roughness = 0.95

	var trim_mat := StandardMaterial3D.new()
	trim_mat.albedo_color = Color("3a3732")
	trim_mat.roughness = 0.7
	trim_mat.metallic = 0.15

	_add_box("Floor", Vector3(ROOM_WIDTH, 0.08, ROOM_DEPTH), Vector3(0, -0.04, 0), floor_mat)
	_add_box("Ceiling", Vector3(ROOM_WIDTH, 0.08, ROOM_DEPTH), Vector3(0, ROOM_HEIGHT + 0.04, 0), ceiling_mat)

	# Walls centered on mid-height
	var mid_y := ROOM_HEIGHT * 0.5
	_add_box("WallNorth", Vector3(ROOM_WIDTH, ROOM_HEIGHT, 0.12), Vector3(0, mid_y, -ROOM_DEPTH * 0.5), wall_mat)
	_add_box("WallSouth", Vector3(ROOM_WIDTH, ROOM_HEIGHT, 0.12), Vector3(0, mid_y, ROOM_DEPTH * 0.5), wall_mat)
	_add_box("WallWest", Vector3(0.12, ROOM_HEIGHT, ROOM_DEPTH), Vector3(-ROOM_WIDTH * 0.5, mid_y, 0), wall_mat)
	_add_box("WallEast", Vector3(0.12, ROOM_HEIGHT, ROOM_DEPTH), Vector3(ROOM_WIDTH * 0.5, mid_y, 0), wall_mat)

	# Baseboards
	var base_h := 0.08
	_add_box("BaseN", Vector3(ROOM_WIDTH, base_h, 0.04), Vector3(0, base_h * 0.5, -ROOM_DEPTH * 0.5 + 0.08), trim_mat)
	_add_box("BaseS", Vector3(ROOM_WIDTH, base_h, 0.04), Vector3(0, base_h * 0.5, ROOM_DEPTH * 0.5 - 0.08), trim_mat)
	_add_box("BaseW", Vector3(0.04, base_h, ROOM_DEPTH), Vector3(-ROOM_WIDTH * 0.5 + 0.08, base_h * 0.5, 0), trim_mat)
	_add_box("BaseE", Vector3(0.04, base_h, ROOM_DEPTH), Vector3(ROOM_WIDTH * 0.5 - 0.08, base_h * 0.5, 0), trim_mat)


func _build_ceiling_lamps() -> void:
	var cols := 3
	var rows := 2
	var margin_x := 1.6
	var margin_z := 1.4
	var span_x := ROOM_WIDTH - margin_x * 2.0
	var span_z := ROOM_DEPTH - margin_z * 2.0

	for r in rows:
		for c in cols:
			var x := -span_x * 0.5 + span_x * float(c) / float(cols - 1)
			var z := -span_z * 0.5 + span_z * float(r) / float(rows - 1)
			_add_ceiling_lamp(x, z)


func _add_ceiling_lamp(x: float, z: float) -> void:
	var fixture := Node3D.new()
	fixture.name = "CeilingLamp"
	fixture.position = Vector3(x, ROOM_HEIGHT, z)
	add_child(fixture)

	var housing_mat := StandardMaterial3D.new()
	housing_mat.albedo_color = Color("2c2a27")
	housing_mat.roughness = 0.55
	housing_mat.metallic = 0.35

	var diffuser_mat := StandardMaterial3D.new()
	diffuser_mat.albedo_color = Color("fff6e8")
	diffuser_mat.emission_enabled = true
	diffuser_mat.emission = Color("ffe9c4")
	diffuser_mat.emission_energy_multiplier = 0.9
	diffuser_mat.roughness = 0.4

	var housing := MeshInstance3D.new()
	housing.mesh = BoxMesh.new()
	(housing.mesh as BoxMesh).size = Vector3(1.35, 0.06, 0.55)
	housing.material_override = housing_mat
	housing.position = Vector3(0, -0.03, 0)
	fixture.add_child(housing)

	var diffuser := MeshInstance3D.new()
	diffuser.mesh = BoxMesh.new()
	(diffuser.mesh as BoxMesh).size = Vector3(1.22, 0.02, 0.42)
	diffuser.material_override = diffuser_mat
	diffuser.position = Vector3(0, -0.065, 0)
	fixture.add_child(diffuser)

	var light := OmniLight3D.new()
	light.light_color = Color("ffe2b8")
	light.light_energy = 1.05
	light.omni_range = 10.0
	light.omni_attenuation = 1.6
	light.shadow_enabled = true
	light.position = Vector3(0, -0.12, 0)
	fixture.add_child(light)


func _add_fill_lights() -> void:
	var ambient := WorldEnvironment.new()
	ambient.name = "WorldEnvironment"
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("101012")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("fff4e8")
	env.ambient_light_energy = 0.08
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	ambient.environment = env
	add_child(ambient)


func _add_box(node_name: String, size: Vector3, pos: Vector3, mat: Material) -> void:
	var body := StaticBody3D.new()
	body.name = node_name
	body.position = pos

	var mesh_inst := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	mesh_inst.mesh = box
	mesh_inst.material_override = mat
	body.add_child(mesh_inst)

	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	col.shape = shape
	body.add_child(col)

	add_child(body)
