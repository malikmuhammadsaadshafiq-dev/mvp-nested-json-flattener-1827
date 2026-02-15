'use client'

import { useState, useEffect } from 'react'
import { FileUploader } from '@/components/FileUploader'
import { JsonTreeViewer } from '@/components/JsonTreeViewer'
import { CsvPreview } from '@/components/CsvPreview'
import { cn, generateCsv } from '@/lib/utils'

interface FileItem {
  id: string
  name: string
  date: string
  size: string
  records: number
  status: 'completed' | 'processing' | 'error'
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('home')
  const [items, setItems] = useState<FileItem[]>([])
  const [currentJson, setCurrentJson] = useState<any>(null)
  const [currentFileName, setCurrentFileName] = useState<string>('')
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'records'>('date')
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Data Analyst')
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    const savedItems = localStorage.getItem('jsonFlattenerItems')
    const savedDark = localStorage.getItem('jsonFlattenerDarkMode')
    const savedName = localStorage.getItem('jsonFlattenerUserName')
    
    if (savedItems) {
      try {
        setItems(JSON.parse(savedItems))
      } catch {}
    } else {
      setItems([
        { id: '1', name: 'stripe-transactions-march.json', date: '2024-03-15T09:23:00Z', size: '1.2 MB', records: 3420, status: 'completed' },
        { id: '2', name: 'shopify-orders-export.json', date: '2024-03-14T16:45:00Z', size: '856 KB', records: 1250, status: 'completed' },
        { id: '3', name: 'github-api-repos.json', date: '2024-03-14T11:30:00Z', size: '423 KB', records: 48, status: 'completed' },
        { id: '4', name: 'analytics-events-nested.json', date: '2024-03-13T14:22:00Z', size: '2.4 MB', records: 15000, status: 'completed' },
        { id: '5', name: 'user-profiles-deep.json', date: '2024-03-13T10:15:00Z', size: '680 KB', records: 892, status: 'completed' },
        { id: '6', name: 'sensor-readings-array.json', date: '2024-03-12T18:30:00Z', size: '3.1 MB', records: 25000, status: 'completed' },
        { id: '7', name: 'ecommerce-inventory.json', date: '2024-03-12T09:00:00Z', size: '520 KB', records: 340, status: 'completed' },
        { id: '8', name: 'api-response-cache.json', date: '2024-03-11T16:20:00Z', size: '1.8 MB', records: 5600, status: 'completed' },
        { id: '9', name: 'webhook-payloads.json', date: '2024-03-11T11:45:00Z', size: '920 KB', records: 145, status: 'completed' },
        { id: '10', name: 'database-dump-users.json', date: '2024-03-10T15:30:00Z', size: '4.2 MB', records: 45000, status: 'completed' },
        { id: '11', name: 'nested-config-settings.json', date: '2024-03-10T08:15:00Z', size: '45 KB', records: 12, status: 'completed' },
        { id: '12', name: 'log-entries-march.json', date: '2024-03-09T20:00:00Z', size: '8.5 MB', records: 120000, status: 'completed' },
      ])
    }
    
    if (savedDark) setDarkMode(JSON.parse(savedDark))
    if (savedName) setUserName(savedName)
  }, [])

  useEffect(() => {
    localStorage.setItem('jsonFlattenerItems', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem('jsonFlattenerDarkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.add('light')
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('jsonFlattenerUserName', userName)
  }, [userName])

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const handleFileUpload = (jsonData: any, fileName: string) => {
    setLoading(true)
    setCurrentJson(jsonData)
    setCurrentFileName(fileName)
    setSelectedPaths(new Set())
    
    setTimeout(() => {
      const recordCount = Array.isArray(jsonData) ? jsonData.length : 1
      const newItem: FileItem = {
        id: Date.now().toString(),
        name: fileName,
        date: new Date().toISOString(),
        size: 'Unknown',
        records: recordCount,
        status: 'completed'
      }
      setItems(prev => [newItem, ...prev])
      setLoading(false)
      setToast({ message: `Successfully processed ${fileName}`, type: 'success' })
    }, 800)
  }

  const handleTogglePath = (path: string) => {
    const newPaths = new Set(selectedPaths)
    if (newPaths.has(path)) {
      newPaths.delete(path)
    } else {
      newPaths.add(path)
    }
    setSelectedPaths(newPaths)
  }

  const handleExport = () => {
    if (!currentJson) return
    
    let dataArray: any[] = Array.isArray(currentJson) ? currentJson : [currentJson]
    const fields = selectedPaths.size > 0 ? Array.from(selectedPaths) : undefined
    const csv = generateCsv(dataArray, fields || [])
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = currentFileName.replace('.json', '.csv')
    a.click()
    window.URL.revokeObjectURL(url)
    
    setToast({ message: 'CSV downloaded successfully', type: 'success' })
  }

  const deleteItem = (id: string) => {
    setItems(items.filter(i => i.id !== id))
    setToast({ message: 'File removed from history', type: 'success' })
  }

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userName.trim().length < 2) {
      setNameError('Name must be at least 2 characters')
      return
    }
    setNameError('')
    setToast({ message: 'Profile updated', type: 'success' })
  }

  const exportAllData = () => {
    const dataStr = JSON.stringify(items, null, 2)
    navigator.clipboard.writeText(dataStr)
    setToast({ message: 'Data copied to clipboard', type: 'success' })
  }

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime()
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'records') return b.records - a.records
    return 0
  })

  const totalRecords = items.reduce((sum, item) => sum + item.records, 0)
  const avgRecords = items.length > 0 ? Math.round(totalRecords / items.length) : 0

  return (
    <div className="min-h-screen bg-bg-base">
      <nav className="sticky top-0 z-50 h-12 bg-bg-raised border-b border-border-default flex items-center px-4">
        <div className="flex items-center gap-2 flex-1">
          <div className="w-6 h-6 rounded bg-accent flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
            </svg>
          </div>
          <span className="font-semibold text-text-primary">JSON Flattener</span>
        </div>
        
        <div className="flex items-center gap-1">
          {['home', 'dashboard', 'settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150',
                activeTab === tab 
                  ? 'bg-accent/10 text-accent' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto p-6">
        {activeTab === 'home' && (
          <div className="space-y-6 fade-in">
            <div className="mb-8">
              <h1 className="text-2xl font-semibold text-text-primary mb-2">Transform Nested JSON to CSV</h1>
              <p className="text-text-secondary">Upload your API responses and flatten them instantly for Excel analysis</p>
            </div>

            {!currentJson ? (
              <div className="max-w-2xl">
                <FileUploader onUpload={handleFileUpload} loading={loading} />
                {loading && (
                  <div className="mt-4 space-y-2">
                    <div className="h-4 bg-bg-raised rounded skeleton w-3/4"></div>
                    <div className="h-4 bg-bg-raised rounded skeleton w-1/2"></div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-text-primary font-medium">{currentFileName}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-accent/10 text-accent">
                      {Array.isArray(currentJson) ? `${currentJson.length} records` : 'Object'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setCurrentJson(null); setSelectedPaths(new Set()) }}
                      className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleExport}
                      disabled={selectedPaths.size === 0}
                      className={cn(
                        'px-4 py-1.5 rounded-md text-sm font-medium text-white transition-all duration-150',
                        selectedPaths.size === 0 
                          ? 'bg-bg-hover text-text-tertiary cursor-not-allowed' 
                          : 'bg-accent hover:bg-accent-hover active:scale-95'
                      )}
                    >
                      Export CSV
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <JsonTreeViewer 
                    data={currentJson} 
                    selectedPaths={selectedPaths}
                    onTogglePath={handleTogglePath}
                  />
                  <CsvPreview 
                    jsonData={currentJson}
                    selectedFields={Array.from(selectedPaths)}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 fade-in">
            <h1 className="text-2xl font-semibold text-text-primary mb-6">Dashboard</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">Total Files</p>
                <p className="text-2xl font-semibold text-text-primary">{items.length}</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">Total Records</p>
                <p className="text-2xl font-semibold text-text-primary">{totalRecords.toLocaleString()}</p>
              </div>
              <div className="bg-bg-raised border border-border-default rounded-lg p-4">
                <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">Avg Records/File</p>
                <p className="text-2xl font-semibold text-text-primary">{avgRecords.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-bg-raised border border-border-default rounded-lg">
              <div className="p-4 border-b border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-medium text-text-primary">Recent Files</h2>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-1.5 bg-bg-base border border-border-default rounded-md text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all"
                  />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-1.5 bg-bg-base border border-border-default rounded-md text-sm text-text-primary focus:border-accent outline-none cursor-pointer"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="name">Sort by Name</option>
                    <option value="records">Sort by Records</option>
                  </select>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-bg-overlay flex items-center justify-center">
                    <svg className="w-6 h-6 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-text-secondary mb-2">No files found</p>
                  <button 
                    onClick={() => setActiveTab('home')}
                    className="text-accent hover:text-accent-hover text-sm font-medium"
                  >
                    Upload your first file
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-border-default">
                  {filteredItems.map((item) => (
                    <div 
                      key={item.id}
                      className="p-4 flex items-center justify-between hover:bg-bg-hover transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-bg-overlay flex items-center justify-center">
                          <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-text-primary">{item.name}</p>
                          <p className="text-xs text-text-tertiary">
                            {new Date(item.date).toLocaleDateString()} • {item.records.toLocaleString()} records
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-text-tertiary hover:text-error transition-all"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6 fade-in">
            <h1 className="text-2xl font-semibold text-text-primary mb-6">Settings</h1>
            
            <div className="bg-bg-raised border border-border-default rounded-lg p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-text-primary">Dark Mode</h3>
                  <p className="text-sm text-text-secondary">Toggle between dark and light theme</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    'w-11 h-6 rounded-full transition-colors relative',
                    darkMode ? 'bg-accent' : 'bg-bg-overlay'
                  )}
                >
                  <span className={cn(
                    'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-150',
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  )} />
                </button>
              </div>

              <div className="border-t border-border-default pt-6">
                <form onSubmit={handleNameSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g., Sarah Chen"
                      className={cn(
                        'w-full px-3 py-2 bg-bg-base border rounded-md text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 transition-all',
                        nameError 
                          ? 'border-error focus:ring-error/20' 
                          : 'border-border-default focus:border-accent focus:ring-accent/20'
                      )}
                    />
                    {nameError && (
                      <p className="mt-1.5 text-xs text-error">{nameError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={userName.trim().length < 2}
                    className="px-4 py-2 bg-accent hover:bg-accent-hover disabled:bg-bg-hover disabled:text-text-tertiary text-white text-sm font-medium rounded-md transition-all active:scale-95"
                  >
                    Save Profile
                  </button>
                </form>
              </div>

              <div className="border-t border-border-default pt-6">
                <h3 className="font-medium text-text-primary mb-2">Data Management</h3>
                <p className="text-sm text-text-secondary mb-4">Export your file history or clear all data</p>
                <div className="flex gap-3">
                  <button
                    onClick={exportAllData}
                    className="px-4 py-2 border border-border-default hover:border-border-strong text-text-primary text-sm font-medium rounded-md transition-all active:scale-95"
                  >
                    Export Data
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to clear all history?')) {
                        setItems([])
                        setToast({ message: 'All data cleared', type: 'success' })
                      }
                    }}
                    className="px-4 py-2 border border-error/50 text-error hover:bg-error/10 text-sm font-medium rounded-md transition-all active:scale-95"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className={cn(
          'fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium transition-all duration-150 z-50',
          toast.type === 'success' 
            ? 'bg-bg-raised border-success/50 text-success' 
            : 'bg-bg-raised border-error/50 text-error'
        )}>
          {toast.message}
        </div>
      )}
    </div>
  )
}