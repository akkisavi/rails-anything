# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_11_24_090000) do
  create_table "active_storage_attachments", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "agent_tasks", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "migration_unit_id", null: false
    t.bigint "recording_id"
    t.bigint "user_id"
    t.string "agent", null: false
    t.text "markdown", size: :medium, null: false
    t.json "payload"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["migration_unit_id"], name: "index_agent_tasks_on_migration_unit_id"
    t.index ["recording_id"], name: "index_agent_tasks_on_recording_id"
    t.index ["user_id"], name: "index_agent_tasks_on_user_id"
  end

  create_table "analyses", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "project_id", null: false
    t.bigint "execution_id"
    t.json "report"
    t.integer "files_count", default: 0, null: false
    t.integer "units_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["execution_id"], name: "index_analyses_on_execution_id"
    t.index ["project_id"], name: "index_analyses_on_project_id"
  end

  create_table "audit_logs", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "project_id", null: false
    t.bigint "user_id"
    t.string "action", null: false
    t.string "subject_type"
    t.bigint "subject_id"
    t.json "details"
    t.datetime "created_at", null: false
    t.index ["project_id", "created_at"], name: "index_audit_logs_on_project_id_and_created_at"
    t.index ["project_id"], name: "index_audit_logs_on_project_id"
    t.index ["subject_type", "subject_id"], name: "index_audit_logs_on_subject"
    t.index ["user_id"], name: "index_audit_logs_on_user_id"
  end

  create_table "comparisons", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "execution_id", null: false
    t.bigint "test_case_id"
    t.integer "position", null: false
    t.boolean "passed", null: false
    t.boolean "required", default: true, null: false
    t.string "strategy", null: false
    t.json "input"
    t.json "original"
    t.json "migrated"
    t.json "differences"
    t.json "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "known_diff_id"
    t.index ["execution_id", "position"], name: "index_comparisons_on_execution_id_and_position", unique: true
    t.index ["execution_id"], name: "index_comparisons_on_execution_id"
    t.index ["known_diff_id"], name: "index_comparisons_on_known_diff_id"
    t.index ["test_case_id"], name: "index_comparisons_on_test_case_id"
  end

  create_table "executions", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "project_id", null: false
    t.bigint "migration_unit_id"
    t.bigint "user_id"
    t.string "kind", null: false
    t.string "status", default: "queued", null: false
    t.string "stage"
    t.integer "total", default: 0, null: false
    t.integer "completed", default: 0, null: false
    t.integer "failed", default: 0, null: false
    t.text "log", size: :medium
    t.string "sandbox"
    t.json "settings"
    t.json "summary"
    t.text "error"
    t.boolean "cancel_requested", default: false, null: false
    t.bigint "migration_attempt_id"
    t.bigint "recording_id"
    t.datetime "started_at"
    t.datetime "finished_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["migration_unit_id", "kind", "created_at"], name: "index_executions_on_migration_unit_id_and_kind_and_created_at"
    t.index ["project_id", "created_at"], name: "index_executions_on_project_id_and_created_at"
    t.index ["project_id"], name: "index_executions_on_project_id"
    t.index ["status"], name: "index_executions_on_status"
    t.index ["user_id"], name: "index_executions_on_user_id"
  end

  create_table "known_diffs", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "migration_unit_id", null: false
    t.bigint "user_id"
    t.json "args"
    t.json "kwargs"
    t.json "actual", null: false
    t.text "reason", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["migration_unit_id"], name: "index_known_diffs_on_migration_unit_id"
    t.index ["user_id"], name: "index_known_diffs_on_user_id"
  end

  create_table "migration_attempts", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "migration_unit_id", null: false
    t.bigint "user_id"
    t.integer "number", null: false
    t.text "code", size: :medium, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.json "checks"
    t.index ["migration_unit_id", "number"], name: "index_migration_attempts_on_migration_unit_id_and_number", unique: true
    t.index ["migration_unit_id"], name: "index_migration_attempts_on_migration_unit_id"
    t.index ["user_id"], name: "index_migration_attempts_on_user_id"
  end

  create_table "migration_units", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "project_id", null: false
    t.bigint "analysis_id"
    t.string "qualified_name", null: false
    t.string "name", null: false
    t.string "kind", default: "function", null: false
    t.string "file_path", null: false
    t.integer "line_start"
    t.integer "line_end"
    t.json "signature"
    t.text "docstring"
    t.text "source_code", size: :medium
    t.string "source_digest"
    t.json "dependencies"
    t.json "side_effects"
    t.json "perf_hints"
    t.integer "complexity", default: 1, null: false
    t.integer "loc", default: 0, null: false
    t.string "risk", default: "low", null: false
    t.integer "priority", default: 0, null: false
    t.string "status", default: "pending", null: false
    t.json "compatibility"
    t.json "manual_inputs"
    t.string "routing", default: "original", null: false
    t.datetime "approved_at"
    t.bigint "approved_by_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "wave"
    t.json "raise_lines"
    t.index ["analysis_id"], name: "index_migration_units_on_analysis_id"
    t.index ["approved_by_id"], name: "index_migration_units_on_approved_by_id"
    t.index ["project_id", "qualified_name"], name: "index_migration_units_on_project_id_and_qualified_name", unique: true
    t.index ["project_id", "status"], name: "index_migration_units_on_project_id_and_status"
    t.index ["project_id", "wave"], name: "index_migration_units_on_project_id_and_wave"
    t.index ["project_id"], name: "index_migration_units_on_project_id"
  end

  create_table "projects", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.text "description"
    t.string "source_language", default: "python", null: false
    t.string "target_runtime", default: "ruby", null: false
    t.string "project_type", default: "library", null: false
    t.string "repository_path", null: false
    t.string "repository_url"
    t.string "analysis_status", default: "not_analyzed", null: false
    t.json "metadata"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "name"], name: "index_projects_on_user_id_and_name", unique: true
    t.index ["user_id"], name: "index_projects_on_user_id"
  end

  create_table "recordings", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "migration_unit_id", null: false
    t.bigint "execution_id"
    t.string "format_version", null: false
    t.string "source_digest", null: false
    t.json "environment"
    t.integer "case_count", default: 0, null: false
    t.integer "unstable_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["execution_id"], name: "index_recordings_on_execution_id"
    t.index ["migration_unit_id"], name: "index_recordings_on_migration_unit_id"
  end

  create_table "test_cases", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "recording_id", null: false
    t.integer "position", null: false
    t.string "origin", default: "manual", null: false
    t.json "args"
    t.json "kwargs"
    t.json "expected"
    t.boolean "stable", default: true, null: false
    t.boolean "required", default: true, null: false
    t.integer "duration_us"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["recording_id", "position"], name: "index_test_cases_on_recording_id_and_position", unique: true
    t.index ["recording_id"], name: "index_test_cases_on_recording_id"
  end

  create_table "users", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "agent_tasks", "migration_units"
  add_foreign_key "agent_tasks", "recordings"
  add_foreign_key "agent_tasks", "users"
  add_foreign_key "analyses", "executions"
  add_foreign_key "analyses", "projects"
  add_foreign_key "audit_logs", "projects"
  add_foreign_key "audit_logs", "users"
  add_foreign_key "comparisons", "executions"
  add_foreign_key "comparisons", "known_diffs", on_delete: :nullify
  add_foreign_key "comparisons", "test_cases"
  add_foreign_key "executions", "migration_units"
  add_foreign_key "executions", "projects"
  add_foreign_key "executions", "users"
  add_foreign_key "known_diffs", "migration_units"
  add_foreign_key "known_diffs", "users"
  add_foreign_key "migration_attempts", "migration_units"
  add_foreign_key "migration_attempts", "users"
  add_foreign_key "migration_units", "analyses"
  add_foreign_key "migration_units", "projects"
  add_foreign_key "migration_units", "users", column: "approved_by_id"
  add_foreign_key "projects", "users"
  add_foreign_key "recordings", "executions"
  add_foreign_key "recordings", "migration_units"
  add_foreign_key "test_cases", "recordings"
end
