'use client'

import React, { useState } from 'react'
import { Calendar, Check, FileText, Link2, Plus, Trash2, Upload, Users } from 'lucide-react'
import type { GroupDeadline, GroupNote, GroupTask, SharedResource, SubjectItem } from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  groupTasks: GroupTask[]
  groupNotes: GroupNote[]
  resources: SharedResource[]
  groupDeadlines: GroupDeadline[]
  onRefresh: () => Promise<void>
  notify: (msg: string, type?: 'ok' | 'err') => void
}

export function GroupsResourcesTab({
  subjects,
  groupTasks,
  groupNotes,
  resources,
  groupDeadlines,
  onRefresh,
  notify,
}: Props) {
  const [taskTitle, setTaskTitle] = useState('')
  const [taskAssignee, setTaskAssignee] = useState('You')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')

  const [resSubject, setResSubject] = useState(subjects[0]?.name || 'Database Systems')
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [resFileName, setResFileName] = useState('')

  const [dlGroup, setDlGroup] = useState('DBMS Team Alpha')
  const [dlTitle, setDlTitle] = useState('')
  const [dlDate, setDlDate] = useState('2026-12-04')

  const handleAddGroupTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'group-task', title: taskTitle, assignee: taskAssignee }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setTaskTitle('')
    notify(data.message)
    await onRefresh()
  }

  const handleToggleGroupTask = async (id: string) => {
    await fetch('/api/groups', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    await onRefresh()
  }

  const handleAddGroupNote = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'group-note', title: noteTitle, content: noteBody }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setNoteTitle('')
    setNoteBody('')
    notify(data.message)
    await onRefresh()
  }

  const handlePdfSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResFileName(file.name)
    if (!resTitle) setResTitle(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setResUrl(reader.result.slice(0, 120000)) // safe inline preview cap
      }
    }
    reader.readAsDataURL(file)
  }

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault()
    const kind = resFileName ? 'pdf' : 'link'
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'resource',
        subject: resSubject,
        title: resTitle,
        kind,
        url: resUrl || '#',
        fileName: resFileName || undefined,
      }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setResTitle('')
    setResUrl('')
    setResFileName('')
    notify(data.message)
    await onRefresh()
  }

  const handleAddDeadline = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'group-deadline',
        groupName: dlGroup,
        title: dlTitle,
        date: dlDate,
      }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setDlTitle('')
    notify(data.message)
    await onRefresh()
  }

  const handleDelete = async (kind: string, id: string) => {
    await fetch(`/api/groups?kind=${kind}&id=${id}`, { method: 'DELETE' })
    await onRefresh()
  }

  return (
    <div className="ws-panel-grid">
      {/* Shared Group Tasks & Notes */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Users size={16} className="text-indigo" /> Shared Study Group Tasks
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddGroupTask}>
          <div className="st-form-row-2">
            <input
              type="text"
              placeholder="Shared task..."
              value={taskTitle}
              onChange={e => setTaskTitle(e.target.value)}
            />
            <input
              type="text"
              placeholder="Assignee (e.g. Aarav)"
              value={taskAssignee}
              onChange={e => setTaskAssignee(e.target.value)}
            />
          </div>
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Add Shared Task
          </button>
        </form>

        <div className="ws-list">
          {groupTasks.map(gt => (
            <div key={gt.id} className={`ws-list-row ${gt.done ? 'is-done' : ''}`}>
              <button
                type="button"
                className={`ws-check ${gt.done ? 'checked' : ''}`}
                onClick={() => handleToggleGroupTask(gt.id)}
              >
                {gt.done && <Check size={12} />}
              </button>
              <div className="ws-list-main">
                <strong>{gt.title}</strong>
                <small>
                  Assignee: {gt.assignee} · Due {gt.dueDate}
                </small>
              </div>
              <button
                type="button"
                className="ws-mini-btn danger"
                onClick={() => handleDelete('group-task', gt.id)}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>

        <hr className="ws-divider" />
        <h5 className="ws-subhead">Shared Group Notes</h5>
        <form className="ws-inline-form" onSubmit={handleAddGroupNote}>
          <input
            type="text"
            placeholder="Group note title..."
            value={noteTitle}
            onChange={e => setNoteTitle(e.target.value)}
          />
          <textarea
            rows={2}
            placeholder="Share summary or meeting notes with your group..."
            value={noteBody}
            onChange={e => setNoteBody(e.target.value)}
          />
          <button type="submit" className="st-btn-outline">
            Post Group Note
          </button>
        </form>
        <div className="ws-notes-list">
          {groupNotes.map(gn => (
            <div key={gn.id} className="ws-note-item">
              <div className="ws-note-head">
                <span className="ws-pill">{gn.author}</span>
                <strong>{gn.title}</strong>
              </div>
              <p className="ws-note-line">{gn.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Resource Sharing & Shared Group Project Calendar */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <FileText size={16} className="text-emerald" /> Resource Sharing (PDFs & Links)
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddResource}>
          <div className="st-form-row-2">
            <select value={resSubject} onChange={e => setResSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Resource title..."
              value={resTitle}
              onChange={e => setResTitle(e.target.value)}
            />
          </div>
          <div className="st-form-row-2">
            <input
              type="url"
              placeholder="Paste link (https://...)"
              value={resFileName ? '' : resUrl}
              onChange={e => {
                setResFileName('')
                setResUrl(e.target.value)
              }}
            />
            <label className="ws-upload-label">
              <Upload size={13} /> {resFileName ? resFileName : 'Upload PDF'}
              <input type="file" accept=".pdf,application/pdf" hidden onChange={handlePdfSelect} />
            </label>
          </div>
          <button type="submit" className="st-btn-small-primary">
            Share Resource
          </button>
        </form>

        <div className="ws-list">
          {resources.map(r => (
            <div key={r.id} className="ws-list-row">
              {r.kind === 'pdf' ? (
                <FileText size={16} className="text-rose" />
              ) : (
                <Link2 size={16} className="text-indigo" />
              )}
              <div className="ws-list-main">
                <a
                  href={r.url}
                  target={r.url.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  download={r.fileName}
                >
                  <strong>{r.title}</strong>
                </a>
                <small>
                  {r.subject} · Shared by {r.uploadedBy}
                </small>
              </div>
              <button
                type="button"
                className="ws-mini-btn danger"
                onClick={() => handleDelete('resource', r.id)}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>

        <hr className="ws-divider" />
        <div className="ws-card-head">
          <h4>
            <Calendar size={16} className="text-amber" /> Shared Group Project Calendar
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddDeadline}>
          <div className="st-form-row-2">
            <input
              type="text"
              placeholder="Project / Group name"
              value={dlGroup}
              onChange={e => setDlGroup(e.target.value)}
            />
            <input type="date" value={dlDate} onChange={e => setDlDate(e.target.value)} />
          </div>
          <div className="ws-row-inline">
            <input
              type="text"
              placeholder="Milestone deadline..."
              value={dlTitle}
              onChange={e => setDlTitle(e.target.value)}
            />
            <button type="submit" className="st-btn-small-primary">
              Add
            </button>
          </div>
        </form>

        <div className="ws-list">
          {groupDeadlines.map(gd => (
            <div key={gd.id} className="ws-list-row">
              <span className="ws-pill amber">{gd.date}</span>
              <div className="ws-list-main">
                <strong>{gd.title}</strong>
                <small>{gd.groupName}</small>
              </div>
              <button
                type="button"
                className="ws-mini-btn danger"
                onClick={() => handleDelete('group-deadline', gd.id)}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
