# Search Volume Checker

A small, private, browser-based tool for checking monthly keyword search volume from a Google Ads Keyword Planner CSV export.

## Use it

1. Open `index.html` in a modern browser (or publish the repository with GitHub Pages).
2. Export keyword ideas from Google Ads Keyword Planner as a CSV. The file should include keyword and monthly search volume columns, such as `Keyword` and `Avg. monthly searches`.
3. Choose or drag the CSV into the tool.
4. Optionally enter comma- or newline-separated keywords and select **Check volume** to filter the imported data.
5. Export the displayed results as a CSV when needed.

The tool reports the search-volume values in the imported file. It does not retrieve live search data, estimate missing values, or require an API key. Data is processed locally in your browser and is not uploaded.

## Supported columns

- Required: a keyword column (`Keyword`, `Search term`, or `Query`) and a monthly volume column (`Avg. monthly searches`, `Average monthly searches`, `Monthly searches`, `Search volume`, or `Volume`).
- Optional: a `Competition` column and a `Top of page bid` column.
