class AddGateEvidence < ActiveRecord::Migration[8.1]
  def change
    add_column :migration_units, :wave, :integer
    add_column :migration_units, :raise_lines, :json
    add_index :migration_units, [ :project_id, :wave ]

    add_column :migration_attempts, :checks, :json

    create_table :known_diffs do |t|
      t.references :migration_unit, null: false, foreign_key: true
      t.references :user, foreign_key: true
      t.json :args
      t.json :kwargs
      t.json :actual, null: false
      t.text :reason, null: false
      t.timestamps
    end

    add_reference :comparisons, :known_diff, foreign_key: { on_delete: :nullify }
  end
end
