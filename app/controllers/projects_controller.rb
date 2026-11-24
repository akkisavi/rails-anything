class ProjectsController < ApplicationController
  TABS = %w[overview codebase units recordings comparisons benchmarks history settings].freeze

  before_action :set_project, only: %i[show edit update destroy analyze routing]

  def index
    @projects = owned_projects.includes(:migration_units).order(updated_at: :desc)
  end

  def show
    @tab = TABS.include?(params[:tab]) ? params[:tab] : "overview"
  end

  def new
    @project = owned_projects.new(repository_path: Projects::RepositoryPath.available.first)
  end

  def create
    @project = owned_projects.new(project_params)
    if @project.save
      AuditLog.record!(project: @project, user: current_user, action: "project.created", subject: @project)
      redirect_to @project, notice: "Project created. Run an analysis to discover migration units."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
    redirect_to project_path(@project, tab: "settings")
  end

  def update
    if @project.update(project_params)
      redirect_to project_path(@project, tab: "settings"), notice: "Project updated."
    else
      @tab = "settings"
      render :show, status: :unprocessable_entity
    end
  end

  def destroy
    @project.destroy!
    redirect_to projects_path, notice: "Project deleted.", status: :see_other
  end

  def analyze
    execution = Executions::Start.call(project: @project, user: current_user, kind: "analyze")
    redirect_to execution
  end

  # Routing configuration for a runtime shim (planned). Read-only.
  def routing
    render json: {
      project: @project.name, generated_at: Time.current.utc.iso8601,
      units: @project.migration_units.order(:qualified_name).map do |u|
        { unit: u.qualified_name, routing: u.routing, approved: u.approved_at.present?,
          attempt: u.current_attempt&.number }
      end
    }
  end

  private

  def set_project
    @project = owned_projects.find(params[:id])
  end

  def project_params
    params.expect(project: %i[name description source_language target_runtime project_type repository_path repository_url])
  end
end
