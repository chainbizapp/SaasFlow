#!/bin/bash

# Usage: ./scripts/move_files.sh <source_path> <destination_path>
# Example: ./scripts/move_files.sh backend/src/SaasFlow.Api/wwwroot/uploads/old/file.txt backend/src/SaasFlow.Api/wwwroot/uploads/2/new/file.txt

SOURCE=$1
DEST=$2

if [ -z "$SOURCE" ] || [ -z "$DEST" ]; then
  echo "Usage: $0 <source_path> <destination_path>"
  exit 1
fi

if [ ! -f "$SOURCE" ] && [ ! -d "$SOURCE" ]; then
  echo "Error: Source '$SOURCE' does not exist."
  exit 1
fi

# Ensure destination directory exists
DEST_DIR=$(dirname "$DEST")
if [ ! -d "$DEST_DIR" ]; then
  echo "Creating directory: $DEST_DIR"
  mkdir -p "$DEST_DIR"
fi

# Move the file
echo "Moving '$SOURCE' to '$DEST'..."
mv "$SOURCE" "$DEST"

if [ $? -eq 0 ]; then
  echo "Success!"
else
  echo "Error: Failed to move file."
  exit 1
fi
