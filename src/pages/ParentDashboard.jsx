
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Student } from '@/api/entities';
import { ParentSnapshot } from '@/api/entities';
import { ParentResource } from '@/api/entities';
import { SemesterRecord } from '@/api/entities';
import { EngagementScore } from '@/api/entities';
import { SemesterFinance } from '@/api/entities';
import { WellnessCheckin } from '@/api/entities';
import { RoadmapPlan } from '@/api/entities';
import { TimelineTask } from '@/api/entities';
import { StudentJourneyProgress } from '@/api/entities';
// import { VideoPost } from '@/api/entities'; // No longer needed
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Map, BookOpen, AlertTriangle, Target } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import PremiumGuard from '../components/auth/PremiumGuard';
import AuthGuard from '../components/auth/AuthGuard';

import ParentResourcesLibrary from '../components/parent/ParentResourcesLibrary';
import StudentJourneyContent from '../components/parent/StudentJourneyContent';

function ParentDashboardContent() {
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // const [startVideo, setStartVideo] = useState(null); // No longer needed

  // Read tab from URL parameter, default to "journey"
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'journey'; // Changed default from 'start' to 'journey'
  const [activeTab, setActiveTab] = useState(initialTab);

  // Data states
  const [academicData, setAcademicData] = useState([]);
  const [engagementData, setEngagementData] = useState([]);
  const [financialData, setFinancialData] = useState([]);
  const [wellnessData, setWellnessData] = useState([]);

  // States for Journey & Plan tab
  const [roadmapPlan, setRoadmapPlan] = useState(null);
  const [timelineTasks, setTimelineTasks] = useState([]);
  const [journeyProgress, setJourneyProgress] = useState({});

  const generateSnapshot = useCallback(async (
    parentUser,
    student,
    term,
    academicRecords,
    engagementScores,
    finances,
    recentCheckins) => {
    try {
      const sharing = student.parent_sharing_level || 'basic';

      let gpa_trend = 'steady';
      let credit_completion_pct = 0;
      let engagement_score_summary = 'Not available';
      let financial_status_summary = 'Not available';
      let wellness_summary = 'Not available';

      if (sharing === 'basic' || sharing === 'expanded') {
        if (academicRecords && academicRecords.length >= 2) {
          const current = academicRecords[0];
          const previous = academicRecords[1];
          gpa_trend = current.gpa_cumulative > previous.gpa_cumulative ? 'up' :
            current.gpa_cumulative < previous.gpa_cumulative ? 'down' : 'steady';

          const totalCredits = academicRecords.reduce((sum, r) => sum + (r.credits_completed || 0), 0);
          credit_completion_pct = Math.min(100, Math.round(totalCredits / 120 * 100));
        }

        if (engagementScores && engagementScores.length > 0) {
          const score = engagementScores[0];
          engagement_score_summary = `${score.leadership_roles_count || 0} leadership roles, ${score.breadth || 0} activity categories`;
        }

        if (finances && finances.length > 0) {
          const finance = finances[0];
          const renewalStatus = finance.renewal_status === 'renewed' ? 'Aid renewed' :
            finance.renewal_status === 'lost' ? 'Aid at risk' : 'Aid pending review';
          financial_status_summary = `${renewalStatus}, out-of-pocket $${(finance.out_of_pocket_usd || 0)?.toLocaleString()}`;
        }

        if (recentCheckins && recentCheckins.length >= 2) {
          const recent = recentCheckins.slice(0, 2);
          const stressTrend = recent[0].stress_level > recent[1].stress_level ? '↑' :
            recent[0].stress_level < recent[1].stress_level ? '↓' : '→';
          wellness_summary = `Stress trend ${stressTrend}`;
        }
      }

      const snapshotData = {
        parent_id: parentUser.id,
        student_id: student.id,
        term,
        gpa_trend,
        credit_completion_pct,
        engagement_score_summary,
        financial_status_summary,
        wellness_summary,
        sharing_level: sharing
      };

      const saved = await ParentSnapshot.create(snapshotData);
      return saved;
    } catch (error) {
      console.error("Error generating snapshot:", error);
      return {
        parent_id: parentUser.id,
        student_id: student.id,
        term,
        gpa_trend: 'steady',
        credit_completion_pct: 0,
        engagement_score_summary: 'Data not available',
        financial_status_summary: 'Data not available',
        wellness_summary: 'Data not available',
        sharing_level: student.parent_sharing_level || 'basic'
      };
    }
  }, []);

  const loadStudentData = useCallback(async (currentUser, student) => {
    if (student.parent_sharing_level === 'private') {
      setSnapshot({ privacy_level: 'private' });
      try {
        const parentResources = await ParentResource.list().catch(() => []);
        setResources(parentResources || []);
      } catch (error) {
        console.error("Error loading resources for private student:", error);
        setResources([]);
      }
      setAcademicData([]);
      setEngagementData([]);
      setFinancialData([]);
      setWellnessData([]);
      setRoadmapPlan(null);
      setTimelineTasks([]);
      setJourneyProgress({});
      return;
    }

    try {
      const currentTerm = `${new Date().getFullYear()} ${new Date().getMonth() < 6 ? 'Spring' : 'Fall'}`;

      const dataPromises = [
        SemesterRecord?.filter ? SemesterRecord.filter({ student_id: student.id }, '-updated_date', 2).catch(() => []) : Promise.resolve([]),
        EngagementScore?.filter ? EngagementScore.filter({ student_id: student.id }).catch(() => []) : Promise.resolve([]),
        SemesterFinance?.filter ? SemesterFinance.filter({ student_id: student.id }, '-updated_date', 1).catch(() => []) : Promise.resolve([]),
        WellnessCheckin?.filter ? WellnessCheckin.filter({ user_id: student.user_id }, '-date', 5).catch(() => []) : Promise.resolve([]),
        ParentResource.list().catch(() => []),
        RoadmapPlan.filter({ student_id: student.id, status: 'Active' }, '-generated_at', 1).catch(() => [])
      ];


      const [
        semesterRecords,
        engagementScores,
        finances,
        wellnessCheckins,
        parentResources,
        roadmapPlans] =
        await Promise.all(dataPromises);

      setAcademicData(semesterRecords || []);
      setEngagementData(engagementScores || []);
      setFinancialData(finances || []);
      setWellnessData(wellnessCheckins || []);
      setResources(parentResources || []);

      // Load roadmap and tasks
      if (roadmapPlans && roadmapPlans.length > 0) {
        const plan = roadmapPlans[0];
        setRoadmapPlan(plan);

        // Load tasks for this plan
        const tasks = await TimelineTask.filter({ roadmap_plan_id: plan.id }, 'due_date').catch(() => []);
        setTimelineTasks(tasks || []);

        // Load progress
        const progressRecords = await StudentJourneyProgress.filter({ student_id: student.id }).catch(() => []);
        const progressMap = {};
        (progressRecords || []).forEach((p) => {
          progressMap[p.task_id] = {
            done: p.done || false,
            recordId: p.id,
            done_at: p.done_at,
            notes: p.notes
          };
        });
        setJourneyProgress(progressMap);
      } else {
        setRoadmapPlan(null);
        setTimelineTasks([]);
        setJourneyProgress({});
      }

      // Handle ParentSnapshot
      let snapshotData = await ParentSnapshot.filter({
        student_id: student.id,
        term: currentTerm
      }).catch(() => []);

      if (snapshotData.length === 0) {
        snapshotData = await generateSnapshot(
          currentUser,
          student,
          currentTerm,
          semesterRecords || [],
          engagementScores || [],
          finances || [],
          wellnessCheckins || []
        );
      } else {
        snapshotData = snapshotData[0];
      }

      setSnapshot(snapshotData);

    } catch (error) {
      console.error("Error loading student data:", error);
      setSnapshot({
        parent_id: currentUser?.id,
        student_id: student.id,
        term: `${new Date().getFullYear()} ${new Date().getMonth() < 6 ? 'Spring' : 'Fall'}`,
        gpa_trend: 'steady',
        credit_completion_pct: 0,
        engagement_score_summary: 'Data not available',
        financial_status_summary: 'Data not available',
        wellness_summary: 'Data not available',
        sharing_level: student.parent_sharing_level || 'basic'
      });
      setAcademicData([]);
      setEngagementData([]);
      setFinancialData([]);
      setWellnessData([]);
      setRoadmapPlan(null);
      setTimelineTasks([]);
      setJourneyProgress({});
      setResources([]);
    }
  }, [generateSnapshot]);

  const handleStudentChange = async (student) => {
    setSelectedStudent(student);
    if (user) {
      await loadStudentData(user, student);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const userData = await User.me();
        setUser(userData);

        if (userData.user_role !== 'Parent') {
          setIsLoading(false);
          return;
        }

        let familyStudents = [];
        try {
          familyStudents = await Student.filter({ family_id: userData.family_id });
          setStudents(familyStudents);
        } catch (error) {
          console.warn("Could not load family students:", error);
          setStudents([]);
          setIsLoading(false);
          return;
        }

        if (familyStudents.length > 0) {
          const student = familyStudents[0];
          setSelectedStudent(student);
          await loadStudentData(userData, student);
        } else {
          setSelectedStudent(null);
          setSnapshot(null);
          setAcademicData([]);
          setEngagementData([]);
          setFinancialData([]);
          setWellnessData([]);
          setRoadmapPlan(null);
          setTimelineTasks([]);
          setJourneyProgress({});
          setResources([]);
        }

        // Removed "Start with End in Mind" video loading logic
      } catch (error) {
        console.error("Error loading parent dashboard data:", error);
        setUser(null);
        setStudents([]);
        setSelectedStudent(null);
        setSnapshot(null);
        setAcademicData([]);
        setEngagementData([]);
        setFinancialData([]);
        setWellnessData([]);
        setRoadmapPlan(null);
        setTimelineTasks([]);
        setJourneyProgress({});
        setResources([]);
      }
      setIsLoading(false);
    };
    loadData();
  }, [loadStudentData]);

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>);

  }

  if (user?.user_role !== 'Parent') {
    return (
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            The Parent Dashboard is only available for parent accounts.
          </AlertDescription>
        </Alert>
      </div>);

  }

  // Removed getPlayerDetails helper function

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Journey & Plan</h1>
            <p className="text-gray-600">Roadmap guidance for your student's college journey</p>
          </div>
        </div>

        {students.length > 0 && (
          <select
            value={selectedStudent?.id || ''}
            onChange={(e) => {
              const student = students.find((s) => s.id === e.target.value);
              if (student) handleStudentChange(student);
            }}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.first_name} {student.last_name}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedStudent && (
        <>
          {selectedStudent.parent_sharing_level === 'private' && (
            <Alert className="border-blue-200 bg-blue-50">
              <AlertTriangle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                {selectedStudent.first_name} has set their sharing preferences to private.
                You can still access resources below.
              </AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2"> {/* Changed grid-cols-3 to grid-cols-2 */}
              {/* Removed "Start with End in Mind" tab trigger */}
              <TabsTrigger value="journey" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Map className="w-4 h-4 mr-2" />
                Journey & Plan
              </TabsTrigger>
              <TabsTrigger value="resources">
                <BookOpen className="w-4 h-4 mr-2" />
                Resources
              </TabsTrigger>
            </TabsList>

            {/* Removed TabsContent for "start" */}

            <TabsContent value="journey" className="mt-6">
              <StudentJourneyContent
                student={selectedStudent}
                roadmapPlan={roadmapPlan}
                timelineTasks={timelineTasks}
                journeyProgress={journeyProgress}
                user={user}
                onProgressUpdate={async () => {
                  if (user && selectedStudent) {
                    await loadStudentData(user, selectedStudent);
                  }
                }}
              />
            </TabsContent>

            <TabsContent value="resources" className="mt-6">
              <ParentResourcesLibrary
                resources={resources}
                student={selectedStudent}
              />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>);

}

export default function ParentDashboard() {
  return (
    <AuthGuard>
      <ParentDashboardContent />
    </AuthGuard>
  );
}
