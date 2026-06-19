'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { 
  getCourses, 
  getMaterials, 
  getLecturers,
  getActivityLogs,
  Course,
  Material,
  Lecturer,
  ActivityLog,
  saveCourses,
  saveMaterials,
  saveLecturers,
  logActivity
} from '@/lib/storage'
import { useTheme } from '@/components/theme-provider'
import { 
  Sun, 
  Moon,
  LogOut,
  Lock,
  Plus,
  Trash2,
  Upload,
  Eye,
  Shield,
  GraduationCap,
  Users,
  FileText,
  Activity
} from 'lucide-react'

export default function AdminPanel() {
  const { theme, toggleTheme } = useTheme()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [courses, setCourses] = useState<Course[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [lecturers, setLecturers] = useState<Lecturer[]>([])
  const [logs, setLogs] = useState<ActivityLog[]>([])
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  
  const [newMaterial, setNewMaterial] = useState({ title: '', courseId: '', description: '' })
  const [newCourse, setNewCourse] = useState({ code: '', name: '' })
  const [newLecturer, setNewLecturer] = useState({ name: '', email: '' })
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadedFile, setUploadedFile] = useState<{name: string, dataUrl: string} | null>(null)

  useEffect(() => {
    const savedAuth = sessionStorage.getItem('goschoolvault_admin_auth')
    if (savedAuth === 'true') {
      setIsLoggedIn(true)
      refreshData()
    }
  }, [])

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    if (email === 'admin@goschoolvault.edu' && password === 'admin123') {
      setIsLoggedIn(true)
      sessionStorage.setItem('goschoolvault_admin_auth', 'true')
      logActivity('Admin Login', 'Admin console accessed')
      refreshData()
      showNotification('Welcome, Admin!')
    } else {
      showNotification('Invalid credentials', 'error')
    }
  }

  const handleSignOut = () => {
    setIsLoggedIn(false)
    sessionStorage.removeItem('goschoolvault_admin_auth')
  }

  const refreshData = () => {
    setCourses(getCourses())
    setMaterials(getMaterials())
    setLecturers(getLecturers())
    setLogs(getActivityLogs())
  }

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleFileSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      showNotification('Only PDF files are supported', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      setUploadedFile({ name: file.name, dataUrl: e.target?.result as string })
    }
    reader.readAsDataURL(file)
  }

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadedFile || !newMaterial.title || !newMaterial.courseId) {
      showNotification('Please fill all fields', 'error')
      return
    }

    const material: Material = {
      id: `mat-${Date.now()}`,
      title: newMaterial.title,
      fileName: uploadedFile.name,
      fileSize: '1.5 MB',
      uploadDate: new Date().toISOString().split('T')[0],
      downloadCount: 0,
      courseId: newMaterial.courseId,
      description: newMaterial.description,
      fileData: uploadedFile.dataUrl
    }

    saveMaterials([material, ...getMaterials()])
    logActivity('Material Uploaded', `Added "${newMaterial.title}"`)
    showNotification('Material uploaded successfully')
    setNewMaterial({ title: '', courseId: '', description: '' })
    setUploadedFile(null)
    refreshData()
  }

  const handleDeleteMaterial = (id: string) => {
    saveMaterials(getMaterials().filter(m => m.id !== id))
    logActivity('Material Deleted', 'Material removed')
    showNotification('Material deleted')
    refreshData()
  }

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCourse.code || !newCourse.name) {
      showNotification('Code and name required', 'error')
      return
    }

    const course: Course = {
      id: `course-${Date.now()}`,
      code: newCourse.code,
      name: newCourse.name,
      description: '',
      departmentId: 'intro',
      level: 100,
      semester: 1,
      lecturerId: lecturers[0]?.id || 'instructor'
    }

    saveCourses([...getCourses(), course])
    logActivity('Course Added', `Added ${newCourse.code}`)
    showNotification('Course added successfully')
    setNewCourse({ code: '', name: '' })
    refreshData()
  }

  const handleDeleteCourse = (id: string) => {
    saveCourses(getCourses().filter(c => c.id !== id))
    saveMaterials(getMaterials().filter(m => m.courseId !== id))
    logActivity('Course Deleted', 'Course removed')
    showNotification('Course deleted')
    refreshData()
  }

  const handleAddLecturer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLecturer.name) {
      showNotification('Name required', 'error')
      return
    }

    const lecturer: Lecturer = {
      id: `lec-${Date.now()}`,
      name: newLecturer.name,
      email: newLecturer.email,
      departmentId: 'intro'
    }

    saveLecturers([...getLecturers(), lecturer])
    logActivity('Lecturer Added', `Added ${newLecturer.name}`)
    showNotification('Lecturer added successfully')
    setNewLecturer({ name: '', email: '' })
    refreshData()
  }

  const handleDeleteLecturer = (id: string) => {
    saveLecturers(getLecturers().filter(l => l.id !== id))
    logActivity('Lecturer Deleted', 'Lecturer removed')
    showNotification('Lecturer deleted')
    refreshData()
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-lg">
          <div className="text-center space-y-4 mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Admin Portal
            </h1>
            <p className="text-sm text-muted-foreground">
              GoSchoolVault Management Console
            </p>
          </div>

          <div className="bg-muted/50 border border-border rounded-xl p-4 text-sm text-muted-foreground mb-8 space-y-2">
            <p>admin@goschoolvault.edu</p>
            <p>admin123</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            <button
              type="submit"
              className="w-full py-3 font-medium text-sm bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="text-center mt-6">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← Back to Library
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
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
                  Admin Console
                </p>
              </div>
            </Link>
            
            <div className="flex items-center gap-3">
              <Link 
                href="/"
                className="px-4 py-2 text-sm font-medium bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                Library
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
              >
                {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </button>
              <button 
                onClick={handleSignOut}
                className="px-4 py-2 text-sm font-medium bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl font-medium text-sm shadow-lg ${
          notification.type === 'success' ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
        }`}>
          {notification.message}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-6">
            <FileText className="h-5 w-5 text-primary mb-3" />
            <div className="text-2xl font-bold text-foreground">{materials.length}</div>
            <div className="text-sm text-muted-foreground">Materials</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <GraduationCap className="h-5 w-5 text-primary mb-3" />
            <div className="text-2xl font-bold text-foreground">{courses.length}</div>
            <div className="text-sm text-muted-foreground">Courses</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <Users className="h-5 w-5 text-primary mb-3" />
            <div className="text-2xl font-bold text-foreground">{lecturers.length}</div>
            <div className="text-sm text-muted-foreground">Lecturers</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <Activity className="h-5 w-5 text-primary mb-3" />
            <div className="text-2xl font-bold text-foreground">{logs.length}</div>
            <div className="text-sm text-muted-foreground">Activity Logs</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Materials Section */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-foreground">
              Materials
            </h2>

            <form onSubmit={handleAddMaterial} className="space-y-4 mb-8 pb-8 border-b border-border">
              <input
                type="text"
                value={newMaterial.title}
                onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                placeholder="Material title"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <select
                value={newMaterial.courseId}
                onChange={(e) => setNewMaterial({...newMaterial, courseId: e.target.value})}
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="">Select course</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code}</option>
                ))}
              </select>
              <input
                type="text"
                value={newMaterial.description}
                onChange={(e) => setNewMaterial({...newMaterial, description: e.target.value})}
                placeholder="Description"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              
              <label className="block w-full px-4 py-3 border-2 border-dashed border-border rounded-xl cursor-pointer text-center hover:border-primary transition-colors">
                {uploadedFile ? uploadedFile.name : '+ Upload PDF'}
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="w-full py-3 font-medium text-sm bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
              >
                Add Material
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {materials.map(m => (
                <div key={m.id} className="flex items-center justify-between bg-background p-3 border border-border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.fileName}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteMaterial(m.id)}
                    className="ml-2 p-2 hover:bg-destructive/10 transition-colors rounded-lg"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Courses Section */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-foreground">
              Courses
            </h2>

            <form onSubmit={handleAddCourse} className="space-y-4 mb-8 pb-8 border-b border-border">
              <input
                type="text"
                value={newCourse.code}
                onChange={(e) => setNewCourse({...newCourse, code: e.target.value})}
                placeholder="Course code"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <input
                type="text"
                value={newCourse.name}
                onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
                placeholder="Course name"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <button
                type="submit"
                className="w-full py-3 font-medium text-sm bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
              >
                Add Course
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {courses.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-background p-3 border border-border rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-foreground">{c.code}</p>
                    <p className="text-xs text-muted-foreground">{c.name}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteCourse(c.id)}
                    className="p-2 hover:bg-destructive/10 transition-colors rounded-lg"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Lecturers Section */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-foreground">
              Lecturers
            </h2>

            <form onSubmit={handleAddLecturer} className="space-y-4 mb-8 pb-8 border-b border-border">
              <input
                type="text"
                value={newLecturer.name}
                onChange={(e) => setNewLecturer({...newLecturer, name: e.target.value})}
                placeholder="Name"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <input
                type="email"
                value={newLecturer.email}
                onChange={(e) => setNewLecturer({...newLecturer, email: e.target.value})}
                placeholder="Email"
                className="w-full px-4 py-3 border border-border rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <button
                type="submit"
                className="w-full py-3 font-medium text-sm bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
              >
                Add Lecturer
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {lecturers.map(l => (
                <div key={l.id} className="flex items-center justify-between bg-background p-3 border border-border rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-foreground">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{l.email}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteLecturer(l.id)}
                    className="p-2 hover:bg-destructive/10 transition-colors rounded-lg"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-6 text-foreground">
              Activity Logs
            </h2>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {logs.map(log => (
                <div key={log.id} className="bg-background p-3 border border-border rounded-lg">
                  <p className="font-medium text-sm text-foreground">{log.action}</p>
                  <p className="text-xs text-muted-foreground">{log.details}</p>
                  <p className="text-xs text-muted-foreground mt-1">{log.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            GoSchoolVault Admin • © 2026 • All rights reserved
          </p>
        </div>
      </footer>
    </div>
  )
}