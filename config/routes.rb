Rails.application.routes.draw do
  devise_for :users

  get "up" => "rails/health#show", as: :rails_health_check

  root "dashboard#show"

  resources :projects do
    member do
      post :analyze
      get :routing, defaults: { format: :json }
    end
  end

  resources :units, controller: "migration_units", only: %i[show update] do
    member do
      post :approve
      post :routing, action: :set_routing
      post :rollback
    end
    resources :executions, only: :create
    resources :attempts, controller: "migration_attempts", only: %i[create show]
    resources :agent_tasks, only: :create
    resources :manual_inputs, only: %i[create destroy]
    resources :known_diffs, only: :destroy
  end

  resources :executions, only: :show do
    post :cancel, on: :member
  end
  resources :known_diffs, only: :create
  resources :comparisons, only: :show do
    post :promote, on: :member
  end
  resources :recordings, only: %i[index show]
  resources :agent_tasks, only: %i[index show]
  resources :reports, only: %i[index show]

  get "planner" => "planner#index", as: :planner
  get "differential-tests" => "differential_tests#index", as: :differential_tests
  get "benchmarks" => "benchmarks#index", as: :benchmarks
  get "settings" => "settings#show", as: :settings
end
