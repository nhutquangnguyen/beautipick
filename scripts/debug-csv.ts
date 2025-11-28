import * as fs from 'fs'
import { parse } from 'csv-parse/sync'

const csvContent = fs.readFileSync('/Users/macbook/Projects/github/P/gg-map-crawler/ggmap_data_choiced.csv', 'utf-8')

const records = parse(csvContent, {
  columns: true,
  skip_empty_lines: true,
  relax_quotes: true,
  relax_column_count: true,
})

console.log('First 5 records - checking total_reviews field:')
for (let i = 0; i < 5; i++) {
  const row = records[i]
  const name = row.name || 'N/A'
  const totalReviews = row.total_reviews
  console.log(`  ${name.substring(0, 30)}: total_reviews="${totalReviews}", parsed=${parseInt(totalReviews)}`)
  console.log(`    All keys: ${Object.keys(row).join(', ')}`)
}
