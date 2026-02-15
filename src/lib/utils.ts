import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function flattenObject(obj: any, prefix = '', result: Record<string, any> = {}, depth = 0): Record<string, any> {
  if (obj === null || obj === undefined) {
    result[prefix] = obj
    return result
  }

  if (typeof obj !== 'object') {
    result[prefix] = obj
    return result
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) {
      result[prefix] = '[]'
    } else if (obj.every(item => typeof item !== 'object')) {
      result[prefix] = obj.join('|')
    } else {
      obj.forEach((item, index) => {
        flattenObject(item, `${prefix}[${index}]`, result, depth + 1)
      })
    }
    return result
  }

  Object.keys(obj).forEach(key => {
    const newKey = prefix ? `${prefix}.${key}` : key
    flattenObject(obj[key], newKey, result, depth + 1)
  })

  return result
}

export function generateCsv(data: Record<string, any>[], selectedFields: string[]): string {
  if (data.length === 0) return ''
  
  const headers = selectedFields.length > 0 ? selectedFields : Object.keys(data[0])
  const csvRows = [headers.join(',')]
  
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header]
      if (value === null || value === undefined) return ''
      const stringValue = String(value)
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    })
    csvRows.push(values.join(','))
  }
  
  return csvRows.join('\n')
}

export function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    if (current === null || current === undefined) return undefined
    if (key.includes('[')) {
      const [prop, indexStr] = key.split('[')
      const index = parseInt(indexStr.replace(']', ''))
      return current[prop]?.[index]
    }
    return current[key]
  }, obj)
}

export function getAllPaths(obj: any, prefix = ''): string[] {
  const paths: string[] = []
  
  if (obj === null || typeof obj !== 'object') {
    return [prefix]
  }
  
  if (Array.isArray(obj)) {
    if (obj.length === 0) return [prefix]
    if (obj.every(item => typeof item !== 'object')) {
      return [prefix]
    }
    obj.forEach((item, index) => {
      paths.push(...getAllPaths(item, `${prefix}[${index}]`))
    })
    return paths
  }
  
  Object.keys(obj).forEach(key => {
    const newKey = prefix ? `${prefix}.${key}` : key
    if (obj[key] !== null && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      paths.push(...getAllPaths(obj[key], newKey))
    } else {
      paths.push(newKey)
    }
  })
  
  return paths
}