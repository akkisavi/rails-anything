class SettingsController < ApplicationController
  def show
    @sandbox = Sandbox.status
    @config = Sandbox.settings
  end
end
