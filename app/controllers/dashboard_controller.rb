class DashboardController < ApplicationController
  def show
    @stats = Dashboard::Stats.new(current_user)
  end
end
