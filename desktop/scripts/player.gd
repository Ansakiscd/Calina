extends CharacterBody3D
## First-person controller for exploring the room.

const SPEED := 4.2
const MOUSE_SENS := 0.0022
const EYE_HEIGHT := 1.7

@onready var camera: Camera3D = $Camera3D
@onready var hint: Label = $"../UI/Hint"

var _look_pitch := 0.0
var _captured := false


func _ready() -> void:
	position = Vector3(0, 0, 2.5)
	_set_capture(false)


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		if not _captured:
			_set_capture(true)
			get_viewport().set_input_as_handled()
			return

	if event.is_action_pressed("ui_cancel"):
		_set_capture(false)
		get_viewport().set_input_as_handled()
		return

	if _captured and event is InputEventMouseMotion:
		rotate_y(-event.relative.x * MOUSE_SENS)
		_look_pitch = clampf(_look_pitch - event.relative.y * MOUSE_SENS, -1.4, 1.4)
		camera.rotation.x = _look_pitch


func _physics_process(_delta: float) -> void:
	if not _captured:
		velocity = Vector3.ZERO
		return

	var input_dir := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_W):
		input_dir.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S):
		input_dir.y += 1.0
	if Input.is_physical_key_pressed(KEY_A):
		input_dir.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D):
		input_dir.x += 1.0

	var direction := (transform.basis * Vector3(input_dir.x, 0.0, input_dir.y)).normalized()
	if direction != Vector3.ZERO:
		velocity.x = direction.x * SPEED
		velocity.z = direction.z * SPEED
	else:
		velocity.x = move_toward(velocity.x, 0.0, SPEED)
		velocity.z = move_toward(velocity.z, 0.0, SPEED)

	velocity.y = 0.0
	move_and_slide()
	# Keep eye height fixed (no gravity for this prototype step).
	global_position.y = 0.0
	camera.position = Vector3(0, EYE_HEIGHT, 0)


func _set_capture(enabled: bool) -> void:
	_captured = enabled
	if enabled:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
		if hint:
			hint.visible = false
	else:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
		if hint:
			hint.visible = true
			hint.text = "Calina — клик для игры · WASD · мышь · Esc"
