#!/bin/sh
set -eu

# Keep this site's sign-in separate from the user's default Cloud project.
export GOOGLE_CLOUD_PROJECT=maybelucas-analytics
export CLOUDSDK_CONFIG="$HOME/.config/gcloud/$GOOGLE_CLOUD_PROJECT"
unset GOOGLE_CLOUD_QUOTA_PROJECT

if [ "${1:-}" = login ]; then
  umask 077
  unset GOOGLE_APPLICATION_CREDENTIALS
  exec gcloud auth application-default login \
    --project="$GOOGLE_CLOUD_PROJECT" \
    --impersonate-service-account="ga4-reader@$GOOGLE_CLOUD_PROJECT.iam.gserviceaccount.com" \
    --scopes=https://www.googleapis.com/auth/analytics.readonly
fi

export GOOGLE_APPLICATION_CREDENTIALS="$CLOUDSDK_CONFIG/application_default_credentials.json"
export ANALYTICS_MCP_ALLOW_WRITE=false
# Desktop clients can start without the shell profile that adds uvx to PATH.
export PATH="$PATH:$HOME/.local/bin"
exec uvx analytics-mcp@1.1.1
