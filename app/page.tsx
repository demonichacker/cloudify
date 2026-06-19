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
  GraduationCap,
  Shield
} from 'lucide-react'

export default function Home() {
  const { theme, toggleTheme } = useTheme()
  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [lecturers, setLecturers] = useState<Lecturer[]>([])

  useEffect(() => {
    setCourses(getCourses())
    setMaterials(getMaterials())
    setLecturers(getLecturers())
  }, [])

  const filteredMaterials = materials.filter(m =>
    m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDownload = (material: Material) => {
    downloadMaterialFile(material)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Modern Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-xl">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  GoSchoolVault
                </h1>
                <p className="text-xs text-muted-foreground">
                  Secure Learning Repository
                </p>
              </div>
            </Link>
            
            <div className="flex items-center gap-3">
              <nav className="hidden md:flex items-center gap-6 mr-4">
                <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Home
                </Link>
                <Link href="/courses" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Courses
                </Link>
              </nav>
              <Link 
                href="/admin"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Admin
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight mb-3 text-foreground">
            Welcome to GoSchoolVault
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your secure, organized repository for all academic materials. Access course notes, past questions, and study resources anytime.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-10">
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="Search courses, materials, and resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">{materials.length}</div>
            <div className="text-sm text-muted-foreground">Materials Available</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">{courses.length}</div>
            <div className="text-sm text-muted-foreground">Courses</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-1">{lecturers.length}</div>
            <div className="text-sm text-muted-foreground">Lecturers</div>
          </div>
        </div>

        {/* Materials Grid */}
        <div>
          <h3 className="text-lg font-semibold mb-6 text-foreground">
            Available Materials
          </h3>
          {filteredMaterials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMaterials.map((material) => {
                const course = courses.find(c => c.id === material.courseId)
                const lecturer = course ? lecturers.find(l => l.id === course.lecturerId) : null

                return (
                  <div
                    key={material.id}
                    className="group bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                          {course?.code || 'GENERAL'}
                        </span>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {material.fileSize || '1.5 MB'}
                      </div>
                    </div>

                    <h4 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {material.title}
                    </h4>
                    
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {material.description || 'Learning material'}
                    </p>

                    {lecturer && (
                      <div className="text-xs text-muted-foreground mb-4">
                        By {lecturer.name}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-xs text-muted-foreground">
                        Downloads: {material.downloadCount}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setPreviewMaterial(material)
                            setIsPreviewOpen(true)
                          }}
                          className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4 text-foreground" />
                        </button>
                        <button
                          onClick={() => handleDownload(material)}
                          className="p-2 rounded-lg bg-primary hover:bg-primary/90 transition-colors"
                          title="Download"
                        >
                          <Download className="h-4 w-4 text-primary-foreground" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-card border border-border rounded-xl">
              <BookMarked className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium text-foreground">No materials found</p>
              <p className="text-sm text-muted-foreground mt-2">Try a different search query</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">GoSchoolVault</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Secure Learning Repository • © 2026 • All rights reserved
          </p>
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