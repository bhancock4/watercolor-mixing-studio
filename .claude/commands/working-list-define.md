Read the user's input below and create/replace the working list for this session.

Save the list to `/Users/ben/Documents/Code/watercolor-mixing-studio/.claude/working-list.json` as a JSON array of objects with this structure:
```json
[
  {
    "id": 1,
    "item": "Short description of the work item",
    "status": "pending",
    "resolution": null
  }
]
```

Status should always start as `"pending"`. If a working list already exists, confirm with the user before replacing it.

After saving, display the list in a clean numbered format.

$ARGUMENTS
