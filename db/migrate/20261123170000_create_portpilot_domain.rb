class CreatePortpilotDomain < ActiveRecord::Migration[8.1]
  def change
    create_table :projects do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.text :description
      t.string :source_language, null: false, default: "python"
      t.string :target_runtime, null: false, default: "ruby"
      t.string :project_type, null: false, default: "library"
      t.string :repository_path, null: false
      t.string :repository_url
      t.string :analysis_status, null: false, default: "not_analyzed"
      t.json :metadata
      t.timestamps
    end
    add_index :projects, [ :user_id, :name ], unique: true

    create_table :executions do |t|
      t.references :project, null: false, foreign_key: true
      t.references :migration_unit, foreign_key: false, index: false
      t.references :user, foreign_key: true
      t.string :kind, null: false
      t.string :status, null: false, default: "queued"
      t.string :stage
      t.integer :total, null: false, default: 0
      t.integer :completed, null: false, default: 0
      t.integer :failed, null: false, default: 0
      t.text :log, size: :medium
      t.string :sandbox
      t.json :settings
      t.json :summary
      t.text :error
      t.boolean :cancel_requested, null: false, default: false
      t.bigint :migration_attempt_id
      t.bigint :recording_id
      t.datetime :started_at
      t.datetime :finished_at
      t.timestamps
    end
    add_index :executions, [ :migration_unit_id, :kind, :created_at ]
    add_index :executions, [ :project_id, :created_at ]
    add_index :executions, :status

    create_table :analyses do |t|
      t.references :project, null: false, foreign_key: true
      t.references :execution, foreign_key: true
      t.json :report
      t.integer :files_count, null: false, default: 0
      t.integer :units_count, null: false, default: 0
      t.timestamps
    end

    create_table :migration_units do |t|
      t.references :project, null: false, foreign_key: true
      t.references :analysis, foreign_key: true
      t.string :qualified_name, null: false
      t.string :name, null: false
      t.string :kind, null: false, default: "function"
      t.string :file_path, null: false
      t.integer :line_start
      t.integer :line_end
      t.json :signature
      t.text :docstring
      t.text :source_code, size: :medium
      t.string :source_digest
      t.json :dependencies
      t.json :side_effects
      t.json :perf_hints
      t.integer :complexity, null: false, default: 1
      t.integer :loc, null: false, default: 0
      t.string :risk, null: false, default: "low"
      t.integer :priority, null: false, default: 0
      t.string :status, null: false, default: "pending"
      t.json :compatibility
      t.json :manual_inputs
      t.string :routing, null: false, default: "original"
      t.datetime :approved_at
      t.references :approved_by, foreign_key: { to_table: :users }
      t.timestamps
    end
    add_index :migration_units, [ :project_id, :qualified_name ], unique: true
    add_index :migration_units, [ :project_id, :status ]
    add_foreign_key :executions, :migration_units

    create_table :recordings do |t|
      t.references :migration_unit, null: false, foreign_key: true
      t.references :execution, foreign_key: true
      t.string :format_version, null: false
      t.string :source_digest, null: false
      t.json :environment
      t.integer :case_count, null: false, default: 0
      t.integer :unstable_count, null: false, default: 0
      t.timestamps
    end

    create_table :test_cases do |t|
      t.references :recording, null: false, foreign_key: true
      t.integer :position, null: false
      t.string :origin, null: false, default: "manual"
      t.json :args
      t.json :kwargs
      t.json :expected
      t.boolean :stable, null: false, default: true
      t.boolean :required, null: false, default: true
      t.integer :duration_us
      t.timestamps
    end
    add_index :test_cases, [ :recording_id, :position ], unique: true

    create_table :migration_attempts do |t|
      t.references :migration_unit, null: false, foreign_key: true
      t.references :user, foreign_key: true
      t.integer :number, null: false
      t.text :code, size: :medium, null: false
      t.text :notes
      t.timestamps
    end
    add_index :migration_attempts, [ :migration_unit_id, :number ], unique: true

    create_table :agent_tasks do |t|
      t.references :migration_unit, null: false, foreign_key: true
      t.references :recording, foreign_key: true
      t.references :user, foreign_key: true
      t.string :agent, null: false
      t.text :markdown, size: :medium, null: false
      t.json :payload
      t.timestamps
    end

    create_table :comparisons do |t|
      t.references :execution, null: false, foreign_key: true
      t.references :test_case, foreign_key: true
      t.integer :position, null: false
      t.boolean :passed, null: false
      t.boolean :required, null: false, default: true
      t.string :strategy, null: false
      t.json :input
      t.json :original
      t.json :migrated
      t.json :differences
      t.json :notes
      t.timestamps
    end
    add_index :comparisons, [ :execution_id, :position ], unique: true

    create_table :audit_logs do |t|
      t.references :project, null: false, foreign_key: true
      t.references :user, foreign_key: true
      t.string :action, null: false
      t.references :subject, polymorphic: true
      t.json :details
      t.datetime :created_at, null: false
    end
    add_index :audit_logs, [ :project_id, :created_at ]
  end
end
