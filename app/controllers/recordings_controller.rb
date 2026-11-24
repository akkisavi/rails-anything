class RecordingsController < ApplicationController
  def index
    @recordings = owned_recordings.includes(migration_unit: :project).order(created_at: :desc).limit(200)
  end

  def show
    recording = owned_recordings.find(params[:id])
    send_data recording.fixture.download, filename: recording.fixture.filename.to_s, type: "application/jsonl"
  end
end
