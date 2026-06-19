'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  getCourses, 
  getMaterials, 
  getFaculties, 
  getDepartments, 
  getLecturers,
  Faculty,
  Department,
  Course,
  Material,
  Lecturer,
  downloadMaterialFile
} from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import PDFPreviewer from '@/components/pdf-previewer'
import { 
  Search, 
  Download, 
  Eye, 
  Sun, 
  Moon, 
  FileText, 
  Zap, 
  BookMarked,
  ShoppingBag,
  Store,
  ArrowRight,
  Star,
  TrendingUp,
  Grid3X3
} from 'lucide-react'

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [lecturers, setLecturers] = useState<Lecturer[]>([])

  useEffect(() => {
    setCourses(getCourses())
    setMaterials(getMaterials())
    setLecturers(getLecturers())
  }, [])

  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const course = courses.find(c => c.id === m.courseId)
    const matchesCategory = selectedCategory === 'All' || course?.code === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleDownload = (material: Material) => {
    downloadMaterialFile(material)
  }

  const categories = ['All', ...Array.from(new Set(courses.map(c => c.code).filter(Boolean)))]

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Modern Store Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl">
                <Store className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Go Store
                </h1>
                <p className="text-xs text-gray-400">
                  Digital Learning Marketplace
                </p>
              </div>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link 
                href="/admin"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-white text-black rounded-full hover:bg-gray-200 transition-colors"
              >
                Admin
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Moon className="h-5 w-5 text-white" /> : <Sun className="h-5 w-5 text-white" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero Section */}
        <div className="relative mb-16 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-red-600 to-purple-700 p-8 md:p-12">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-sm font-medium text-white mb-6">
              <ShoppingBag className="h-4 w-4" />
              Your Learning Hub
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Discover & Access
              <br />
              Learning Resources
            </h2>
            <p className="text-lg text-white/80 mb-8">
              Browse through curated educational materials, courses, and study resources in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="#materials" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-colors">
                Browse Materials <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#categories" className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-full font-medium hover:bg-white/20 transition-colors">
                View Categories
              </Link>
            </div>
          </div>
          <div className="absolute right-8 top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute right-32 bottom-8 w-48 h-48 bg-black/20 rounded-full blur-3xl"></div>
        </div>

        {/* Search & Filters */}
        <div className="mb-10 space-y-4">
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for materials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-white/10 bg-white/10 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
            />
          </div>

          <div id="categories" className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-orange-500 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <ShoppingBag className="h-8 w-8 text-orange-500" />
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{materials.length}</div>
            <div className="text-sm text-gray-400">Materials Available</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <Grid3X3 className="h-8 w-8 text-purple-500" />
              <Star className="h-5 w-5 text-yellow-500" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{courses.length}</div>
            <div className="text-sm text-gray-400">Course Categories</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <Zap className="h-8 w-8 text-blue-500" />
              <ArrowRight className="h-5 w-5 text-orange-500" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">24/7</div>
            <div className="text-sm text-gray-400">Instant Access</div>
          </div>
        </div>

        {/* Materials Grid */}
        <div id="materials">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">
              Featured Materials
            </h3>
            <span className="text-sm text-gray-400">
              {filteredMaterials.length} items
            </span>
          </div>
          {filteredMaterials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMaterials.map((material) => {
                const course = courses.find(c => c.id === material.courseId)
                const lecturer = course ? lecturers.find(l => l.id === course.lecturerId) : null

                return (
                  <div
                    key={material.id}
                    className="group relative bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300"
                  >
                    <div className="absolute top-4 right-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-medium">
                        {course?.code || 'NEW'}
                      </span>
                    </div>
                    
                    <div className="pr-20 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                        {material.title}
                      </h4>
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {material.description || 'Learning material'}
                      </p>
                    </div>

                    {lecturer && (
                      <div className="text-xs text-gray-500 mb-4">
                        By {lecturer.name}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-gray-400">{material.downloadCount} downloads</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setPreviewMaterial(material)
                            setIsPreviewOpen(true)
                          }}
                          className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4 text-white" />
                        </button>
                        <button
                          onClick={() => handleDownload(material)}
                          className="p-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 transition-colors"
                          title="Download"
                        >
                          <Download className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white/5 border border-white/10 rounded-2xl">
              <BookMarked className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-white">No materials found</p>
              <p className="text-sm text-gray-400 mt-2">Try a different search query or category</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Store className="h-5 w-5 text-orange-500" />
              <span className="text-sm font-medium text-white">Go Store</span>
            </div>
            <p className="text-xs text-gray-400">
              Digital Learning Marketplace • © 2026 • All rights reserved
            </p>
          </div>
        </div>
      </footer>

      {/* PDF Previewer */}
      {previewMaterial && (
        <PDFPreviewer
          isOpen={isPreviewOpen}
          material={previewMaterial}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  )
}