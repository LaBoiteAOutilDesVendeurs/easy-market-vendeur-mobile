#!/bin/zsh

# Fail this script if any subcommand fails.
set -e

# The default execution directory of this script is the ci_scripts directory.
cd $CI_PRIMARY_REPOSITORY_PATH # change working directory to the root of your cloned repo.





HOMEBREW_NO_INSTALL_CLEANUP=TRUE
HOMEBREW_NO_AUTO_UPDATE=1 # disable homebrew's automatic updates.

brew install node

brew install yarn

node --version
yarn --version

yarn install


# Install CocoaPods using Homebrew.

brew install cocoapods

# Install CocoaPods dependencies.
cd ios && pod install # run `pod install` in the `ios` directory.

exit 0