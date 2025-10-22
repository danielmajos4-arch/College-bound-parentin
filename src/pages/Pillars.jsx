import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { GraduationCap, Edit } from "lucide-react";
import PillarVideoSlider from "../components/pillars/PillarVideoSlider";
import { Button } from '@/components/ui/button';
import AuthGuard from '../components/auth/AuthGuard';

function PillarsContent() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setUser(await User.me());
      } catch {
        setUser(null);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">The 9 Pillars of College Bound Parenting</h1>
          <p className="text-gray-600">Your comprehensive guide to navigating the college journey</p>
        </div>
        {user?.role === 'admin' && (
          <Link to={createPageUrl('ManagePillarVideos')}>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Manage Videos
            </Button>
          </Link>
        )}
      </div>
      <PillarVideoSlider />
    </div>
  );
}

export default function Pillars() {
  return (
    <AuthGuard>
      <PillarsContent />
    </AuthGuard>
  );
}