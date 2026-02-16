import React, { useState } from 'react';
import { Project, Tag } from '../types';
import { Layout, Calendar, Archive, Star, Folder, Tag as TagIcon, Plus } from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  tags: Tag[];
  selectedProjectId: string | 'all';
  selectedTagId: string | 'all';
  onSelectProject: (id: string | 'all') => void;
  onSelectTag: (id: string | 'all') => void;
  onAddProject: () => void;
  onAddTag: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  projects,
  tags,
  selectedProjectId,
  selectedTagId,
  onSelectProject,
  onSelectTag,
  onAddProject,
  onAddTag
}) => {
  return (
    <div className="sidebar">
      <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        MENU
      </h3>

      <div
        className={`nav-item ${selectedProjectId === 'all' && selectedTagId === 'all' ? 'active' : ''}`}
        onClick={() => { onSelectProject('all'); onSelectTag('all'); }}
      >
        <Layout size={18} className="nav-icon" />
        All Tasks
      </div>

      <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '24px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
        PROJECTS
        <Plus size={16} style={{ cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); onAddProject(); }} />
      </h3>

      {projects.map(project => (
        <div
          key={project.id}
          className={`nav-item ${selectedProjectId === project.id ? 'active' : ''}`}
          onClick={() => onSelectProject(project.id)}
        >
          <Folder size={18} className="nav-icon" style={{ color: project.color }} />
          {project.name}
        </div>
      ))}

      <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '24px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between' }}>
        TAGS
        <Plus size={16} style={{ cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); onAddTag(); }} />
      </h3>

      {tags.map(tag => (
        <div
          key={tag.id}
          className={`nav-item ${selectedTagId === tag.id ? 'active' : ''}`}
          onClick={() => onSelectTag(tag.id)}
        >
          <TagIcon size={18} className="nav-icon" style={{ color: tag.color }} />
          {tag.name}
        </div>
      ))}
    </div>
  );
};

export default Sidebar;
