
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch'; // Switch is no longer used for 'willing to be contacted' but might be elsewhere or planned. Keeping import just in case, but for this component, it's not strictly necessary.
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button'; // Button is no longer used for 'professional organizations'
import { Badge } from '@/components/ui/badge'; // Badge is no longer used for 'professional organizations'
import { X, Plus, Briefcase } from 'lucide-react'; // X and Briefcase are no longer used for 'professional organizations'
import ImageUploader from './ImageUploader';
import ProfessionalOrgSelector from './ProfessionalOrgSelector';

const TagInput = ({ value = [], onChange, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (newTag && !value.includes(newTag)) {
        onChange([...value, newTag]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((tag, index) => (
          <div key={index} className="flex items-center gap-1 bg-gray-200 rounded-full px-3 py-1 text-sm">
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-gray-500 hover:text-gray-800"
              aria-label={`Remove ${tag}`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
      />
    </div>
  );
};

export default function ParentStep({ data, onChange }) {
  // Removed `isOrgSelectorOpen` state, `handleRemoveOrg`, `handleSaveOrgs`
  // as the ProfessionalOrgSelector component is now used inline and handles its own state.

  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6"> {/* Changed from space-y-8 */}
      {/* Photo and Name/Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        <div className="md:col-span-1">
          <ImageUploader
            photoUrl={data.photo_url}
            onPhotoChange={(url) => handleChange('photo_url', url)}
          />
        </div>
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="first-name">First Name *</Label>
            <Input
              id="first-name"
              value={data.first_name || ''}
              onChange={(e) => handleChange('first_name', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="last-name">Last Name *</Label>
            <Input
              id="last-name"
              value={data.last_name || ''}
              onChange={(e) => handleChange('last_name', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={data.email || ''}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              value={data.phone || ''}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Employer and Title */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="employer">Employer</Label>
          <Input
            id="employer"
            value={data.employer || ''}
            onChange={(e) => handleChange('employer', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={data.title || ''}
            onChange={(e) => handleChange('title', e.target.value)}
          />
        </div>
      </div>

      {/* Undergraduate Colleges */}
      <div className="space-y-2">
          <Label>Undergraduate College(s)</Label>
          <TagInput
              value={data.undergraduate_colleges || []}
              onChange={(colleges) => handleChange('undergraduate_colleges', colleges)}
              placeholder="Add college and press Enter"
          />
      </div>

      {/* Graduate Schools */}
      <div className="space-y-2">
          <Label>Graduate School(s) (if applicable)</Label>
          <TagInput
              value={data.graduate_schools || []}
              onChange={(schools) => handleChange('graduate_schools', schools)}
              placeholder="Add graduate school and press Enter"
          />
      </div>

      {/* Professional Organizations - Inline component approach */}
      <div className="space-y-2">
        <Label>Professional Organizations</Label>
        <ProfessionalOrgSelector
            value={data.professional_organizations || []}
            onChange={(orgs) => handleChange('professional_organizations', orgs)}
        />
      </div>

      {/* LinkedIn URL */}
      <div className="space-y-2">
          <Label htmlFor="linkedin_url">LinkedIn Profile URL (optional)</Label>
          <Input
              id="linkedin_url"
              type="url"
              value={data.linkedin_url || ''}
              onChange={(e) => handleChange('linkedin_url', e.target.value)}
              placeholder="https://linkedin.com/in/your-profile"
          />
      </div>

      {/* What I can bring to Village */}
      <div className="space-y-2">
          <Label htmlFor="insights">What I can bring to The Village</Label>
          <Textarea
              id="insights"
              value={data.insights_and_resources || ''}
              onChange={(e) => handleChange('insights_and_resources', e.target.value)}
              placeholder="e.g., 'I can help students write essays, provide career guidance in finance, or offer internship connections in the tech industry'"
              rows={4}
          />
          <p className="text-sm text-gray-500">
              Share your expertise, connections, or resources you're willing to offer to other families in The Village
          </p>
      </div>

      {/* Willing to be Contacted */}
      <div className="space-y-3">
          <div className="flex items-center space-x-3">
              <Checkbox
                  id="willing_to_be_contacted"
                  checked={data.willing_to_be_contacted || false}
                  onCheckedChange={(checked) => handleChange('willing_to_be_contacted', checked)}
              />
              <label
                  htmlFor="willing_to_be_contacted"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                  I'm willing to be contacted by other parents for strategic insights and mentorship
              </label>
          </div>

          {data.willing_to_be_contacted && (
              <div className="ml-6 space-y-3">
                  <Label>Preferred Contact Methods</Label>
                  <div className="space-y-2">
                      {['Phone', 'Text', 'Email', 'Chat through App'].map((method) => (
                          <div key={method} className="flex items-center space-x-3">
                              <Checkbox
                                  id={`contact-${method}`}
                                  checked={(data.preferred_contact_methods || []).includes(method)}
                                  onCheckedChange={(checked) => {
                                      const methods = data.preferred_contact_methods || [];
                                      const newMethods = checked
                                          ? [...methods, method]
                                          : methods.filter(m => m !== method);
                                      handleChange('preferred_contact_methods', newMethods);
                                  }}
                              />
                              <label
                                  htmlFor={`contact-${method}`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                              >
                                  {method}
                              </label>
                          </div>
                      ))}
                  </div>
              </div>
          )}
      </div>
    </div>
  );
}
