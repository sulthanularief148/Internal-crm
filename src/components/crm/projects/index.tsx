"use client";

import React, { useState, useEffect } from 'react';
import ProjectDashboard from './ProjectDashboard';
import ProjectList from './ProjectList';
import ProjectBuilder from './ProjectBuilder';
import { Project, ProjectMilestone, ProjectTask, ProjectNote } from './types';
import { apiClient } from "@/lib/apiClient";

interface WorkspaceProps {
  token: string;
}

export default function CrmProjectWorkspace({ token }: WorkspaceProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Builder state
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [notes, setNotes] = useState<ProjectNote[]>([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await apiClient.fetch('/api/projects', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.projects) setProjects(data.projects);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProject = async (project: Project) => {
    setSelectedProject(project);
    
    // Fetch related details
    const mRes = await apiClient.fetch(`/api/project-milestones?project_id=${project.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const mData = await mRes.json();
    setMilestones(mData.milestones || []);

    const nRes = await apiClient.fetch(`/api/project-notes?project_id=${project.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
    const nData = await nRes.json();
    setNotes(nData.notes || []);

    // Fetch tasks for all milestones
    if (mData.milestones && mData.milestones.length > 0) {
      let allTasks: ProjectTask[] = [];
      for (const m of mData.milestones) {
        const tRes = await apiClient.fetch(`/api/project-tasks?milestone_id=${m.id}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const tData = await tRes.json();
        if (tData.tasks) allTasks = [...allTasks, ...tData.tasks];
      }
      setTasks(allTasks);
    }
  };

  const handleUpdateTaskStatus = async (taskId: number, newStatus: string) => {
    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    
    await apiClient.fetch('/api/project-tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id: taskId, status: newStatus })
    });
  };

  if (loading) return <div className="p-8 text-white flex items-center justify-center">Loading Projects...</div>;

  if (selectedProject) {
    return (
      <ProjectBuilder 
        project={selectedProject}
        milestones={milestones}
        tasks={tasks}
        notes={notes}
        onBack={() => {
          setSelectedProject(null);
          fetchProjects(); // Refresh metrics
        }}
        onUpdateTaskStatus={handleUpdateTaskStatus}
      />
    );
  }

  return (
    <div className="space-y-6 text-left animate-fade-in">
      <ProjectDashboard projects={projects} />
      <ProjectList projects={projects} onSelect={handleOpenProject} />
    </div>
  );
}
