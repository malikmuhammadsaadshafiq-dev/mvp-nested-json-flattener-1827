'use client'

import { useState } from 'react'
import { cn, getAllPaths } from '@/lib/utils'

interface JsonTreeViewerProps {
  data: any
  selectedPaths: Set<string>
  onTogglePath: (path: string) => void
}

export function JsonTreeViewer({ data, selectedPaths, onTogglePath }: JsonTreeViewerProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggleExpanded = (path: string) => {
    const newExpanded = new Set(expanded)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    setExpanded(newExpanded)
  }

  const renderNode = (value: any, key: string, path: string, depth = 0) => {
    const currentPath = path ? `${path}.${key}` : key
    const isExpandable = value !== null && typeof value === 'object'
    const isArray = Array.isArray(value)
    const isExpanded = expanded.has(currentPath)
    
    if (!isExpandable) {
      return (
        <div 
          key={currentPath}
          className="flex items-center gap-2 py-1 px-2 hover:bg-bg-hover rounded-sm group"
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <input
            type="checkbox"
            checked={selectedPaths.has(currentPath)}
            onChange={() => onTogglePath(currentPath)}
            className="w-4 h-4 rounded border-border-default text-accent focus:ring-accent bg-bg-raised"
          />
          <span className="text-text-secondary font-mono text-xs">{key}:</span>
          <span className={cn(
            'text-sm truncate max-w-[300px]',
            typeof value === 'string' ? 'text-success' : 'text-accent'
          )}>
            {String(value)}
          </span>
        </div>
      )
    }

    return (
      <div key={currentPath}>
        <div 
          className="flex items-center gap-2 py-1 px-2 hover:bg-bg-hover rounded-sm cursor-pointer"
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => toggleExpanded(currentPath)}
        >
          <svg 
            className={cn(
              'w-3 h-3 text-text-tertiary transition-transform duration-150',
              isExpanded && 'rotate-90'
            )} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-text-primary font-medium text-sm">{key}</span>
          <span className="text-text-tertiary text-xs">
            {isArray ? `Array(${value.length})` : `Object(${Object.keys(value).length})`}
          </span>
        </div>
        
        {isExpanded && (
          <div className="fade-in">
            {isArray ? (
              value.map((item: any, index: number) => (
                <div key={`${currentPath}[${index}]`}>
                  {renderNode(item, `[${index}]`, currentPath, depth + 1)}
                </div>
              ))
            ) : (
              Object.entries(value).map(([childKey, childValue]) => (
                renderNode(childValue, childKey, currentPath, depth + 1)
              ))
            )}
          </div>
        )}
      </div>
    )
  }

  if (data === null || typeof data !== 'object') {
    return (
      <div className="p-4 text-text-secondary text-sm">
        Primitive value: {String(data)}
      </div>
    )
  }

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-border-default bg-bg-overlay flex items-center justify-between">
        <span className="text-sm font-medium text-text-primary">JSON Structure</span>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const allPaths = getAllPaths(data)
              allPaths.forEach(path => onTogglePath(path))
            }}
            className="text-xs text-accent hover:text-accent-hover transition-colors"
          >
            Select All
          </button>
          <span className="text-text-tertiary">|</span>
          <button
            onClick={() => {
              selectedPaths.forEach(path => onTogglePath(path))
            }}
            className="text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="p-2 max-h-[400px] overflow-auto">
        {Array.isArray(data) ? (
          data.map((item, index) => renderNode(item, `[${index}]`, '', 0))
        ) : (
          Object.entries(data).map(([key, value]) => renderNode(value, key, '', 0))
        )}
      </div>
      <div className="px-4 py-2 border-t border-border-default bg-bg-overlay text-xs text-text-secondary">
        {selectedPaths.size} fields selected
      </div>
    </div>
  )
}