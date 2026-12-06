class CreateSalaryRevisions < ActiveRecord::Migration[8.1]
  def change
    create_table :salary_revisions do |t|
      t.references :employee, null: false, foreign_key: true
      t.decimal :old_salary, precision: 12, scale: 2, null: false
      t.decimal :new_salary, precision: 12, scale: 2, null: false
      t.string :reason, null: false

      t.timestamps
    end

    add_index :salary_revisions, :created_at
  end
end
