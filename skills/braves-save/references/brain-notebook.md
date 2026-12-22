# Finding or creating the AI Brain notebook

Before doing anything, check whether the user already has a Brain notebook
configured.

**Look for the saved notebook ID:**
Look for a memory or config file that stores the Brain notebook ID. Check the
memory index for a reference like `brain_notebook_id`.

**If no notebook ID is saved:**

1. List existing notebooks: `notebooklm list --json`
2. Look for one titled "AI Brain" or similar (e.g. "[Name]'s AI Brain")
3. **If found:** Use that notebook ID going forward
4. **If NOT found:** Tell the user:
   > "You don't have an AI Brain notebook yet. This is where I'll save a
   > summary of every session so you can search, query, or generate reports
   > from your history over time. Want me to create it now?"
5. If the user agrees, create it: `notebooklm create "[Name]'s AI Brain" --json`
6. Save the notebook ID in a memory file so future sessions find it
   automatically:
   ```
   Memory file: reference_brain_notebook.md
   Content: Brain notebook ID, title, and when it was created
   ```
   Also update the MEMORY.md index.

**If the notebook ID is ALREADY saved:** Verify it still exists with
`notebooklm list --json`. If it was deleted, repeat the creation flow above.
