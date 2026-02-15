'use client'

import { useMemo } from 'react'
import { cn, flattenObject } from '@/lib/utils'

interface CsvPreviewProps {
  jsonData: any
  selectedFields: string[]
  maxRows?: number
}

export function CsvPreview({ jsonData, selectedFields, maxRows = 10 }: CsvPreviewProps) {
  const { headers, rows } = useMemo(() => {
    if (!jsonData) return { headers: [], rows: [] }
    
    let dataArray: any[] = []
    if (Array.isArray(jsonData)) {
      dataArray = jsonData
    } else {
      dataArray = [jsonData]
    }
    
    const flattened = dataArray.map(item => flattenObject(item))
    
    let headers: string[] = []
    if (selectedFields.length > 0) {
      headers = selectedFields
    } else if (flattened.length > 0) {
      headers = Object.keys(flattened[0])
    }
    
    const rows = flattened.slice(0, maxRows).map(row => {
      const rowData: Record<string, string> = {}
      headers.forEach(header => {
        const value = row[header]
        rowData[header] = value !== undefined && value !== null ? String(value) : ''
      })
      return rowData
    })
    
    return { headers, rows }
  }, [jsonData, selectedFields, maxRows])

  if (rows.length === 0) {
    return (
      <div className="bg-bg-raised border border-border-default rounded-lg p-8 text-center">
        <p className="text-text-secondary text-sm">No data to preview</p>
      </div>
    )
  }

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-border-default bg-bg-overlay flex items-center justify-between">
        <span className="text-sm font-medium text-text-primary">CSV Preview</span>
        <span className="text-xs text-text-secondary">
          Showing {rows.length} of {Array.isArray(jsonData) ? jsonData.length : 1} rows
        </span>
      </div>
      
      <div className="overflow-auto max-h-[400px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-bg-overlay sticky top-0">
            <tr>
              {headers.map((header) => (
                <th 
                  key={header}
                  className="px-4 py-2 text-xs font-medium text-text-secondary border-b border-border-default whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr 
                key={index}
                className={cn(
                  'border-b border-border-default last:border-b-0',
                  index % 2 === 0 ? 'bg-bg-raised' : 'bg-bg-base'
                )}
              >
                {headers.map((header) => (
                  <td 
                    key={header}
                    className="px-4 py-2 text-sm text-text-primary font-mono truncate max-w-[200px]"
                    title={row[header]}
                  >
                    {row[header]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}