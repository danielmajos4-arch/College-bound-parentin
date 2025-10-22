
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Family } from '@/api/entities';
import { Parent } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Users, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

import FamilyIntroStep from '../components/family-profile/FamilyIntroStep';
import ParentStep from '../components/family-profile/ParentStep';
import ConfirmSecondParentStep from '../components/family-profile/ConfirmSecondParentStep';
import ReviewStep from '../components/family-profile/ReviewStep';
// PremiumGuard is no longer needed based on the change request
// import PremiumGuard from '../components/auth/PremiumGuard';
import AuthGuard from '../components/auth/AuthGuard';

const createPageUrl = (pageName) => {
  switch (pageName) {
    case 'Dashboard':
      return '/Dashboard';
    default:
      return '/';
  }
};

const STEPS = [
  { id: 'intro', title: 'Get Started', component: FamilyIntroStep },
  { id: 'parent1', title: 'Parent/Guardian 1', component: ParentStep },
  { id: 'confirm_parent2', title: 'Second Parent?', component: ConfirmSecondParentStep },
  { id: 'parent2', title: 'Parent/Guardian 2', component: ParentStep },
  { id: 'review', title: 'Review & Submit', component: ReviewStep }
];

function FamilyProfileContent() {
  const [currentStep, setCurrentStep] = useState(0);
  const [skipParent2, setSkipParent2] = useState(false);
  const [formData, setFormData] = useState({
    parent1: {},
    parent2: {},
    family: {}
  });
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [existingFamily, setExistingFamily] = useState(null);
  const [showSuccessButton, setShowSuccessButton] = useState(false);

  useEffect(() => {
    loadUserAndFamily();
  }, []);

  const loadUserAndFamily = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      // Initialize parent1 with user data as default
      const defaultParent1 = {
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        email: userData.email || '',
        phone: userData.phone || ''
      };

      if (userData.family_id) {
        try {
          const familyData = await Family.get(userData.family_id);
          setExistingFamily(familyData);

          // Try to load primary parent
          if (familyData.primary_contact_parent_id) {
            try {
              const parent1Data = await Parent.get(familyData.primary_contact_parent_id);
              setFormData((prev) => ({ ...prev, parent1: parent1Data }));
            } catch (parent1Error) {
              // Parent doesn't exist, use default user data
              console.warn('Primary parent not found, using user data');
              setFormData((prev) => ({ ...prev, parent1: defaultParent1 }));
            }
          } else {
            // No primary_contact_parent_id set, use default user data
            setFormData((prev) => ({ ...prev, parent1: defaultParent1 }));
          }

          // Try to load secondary parent
          if (familyData.secondary_contact_parent_id) {
            try {
              const parent2Data = await Parent.get(familyData.secondary_contact_parent_id);
              setFormData((prev) => ({ ...prev, parent2: parent2Data }));
              setSkipParent2(false);
            } catch (parent2Error) {
              // Parent doesn't exist, clear parent2 and skip
              console.warn('Secondary parent not found, skipping');
              setFormData((prev) => ({ ...prev, parent2: {} }));
              setSkipParent2(true);
            }
          } else {
            // No secondary parent
            setSkipParent2(true);
          }

          // Set family data
          setFormData((prev) => ({
            ...prev,
            family: { household_name: familyData.family_name }
          }));
        } catch (familyError) {
          console.error('Error loading family:', familyError);
          // If family doesn't exist, clear invalid family_id and start fresh
          if (familyError.response?.status === 404 || familyError.message?.includes('not found')) {
            try {
              await User.update(userData.id, { family_id: null });
            } catch (updateError) {
              console.error('Error clearing invalid family_id:', updateError);
            }
            setExistingFamily(null);
            setFormData({
              parent1: defaultParent1,
              parent2: {},
              family: {}
            });
            setSkipParent2(true);
          } else {
            setError(`Error loading family: ${familyError.message}`);
          }
        }
      } else {
        // No family_id, start fresh
        setExistingFamily(null);
        setFormData({
          parent1: defaultParent1,
          parent2: {},
          family: {}
        });
        setSkipParent2(true);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setError('Unable to load profile. Please try refreshing the page.');
    }
  };

  const updateFormData = (stepKey, data) => {
    setFormData((prev) => ({
      ...prev,
      [stepKey]: data
    }));
  };

  const validateStep = (stepIndex) => {
    const step = STEPS[stepIndex];

    switch (step.id) {
      case 'parent1':
        return formData.parent1.first_name &&
          formData.parent1.last_name &&
          formData.parent1.email;
      case 'parent2':
        if (skipParent2) return true;
        return formData.parent2.first_name &&
          formData.parent2.last_name &&
          formData.parent2.email;
      default:
        return true;
    }
  };

  const canGoNext = () => {
    if (currentStep === STEPS.length - 1) return false;

    // Don't allow "Next" on the confirm_parent2 step - they must choose an option
    if (STEPS[currentStep].id === 'confirm_parent2') return false;

    return validateStep(currentStep);
  };

  const canGoPrev = () => {
    return currentStep > 0;
  };

  const handleNext = () => {
    if (canGoNext()) {
      // If we're on parent1 step, go to confirm_parent2
      // If we're on parent2 step, go to review
      // Otherwise, just go to next step
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (canGoPrev()) {
      const currentStepId = STEPS[currentStep].id;

      // If we're on review and we skipped parent2, go back to confirm_parent2
      if (currentStepId === 'review' && skipParent2) {
        setCurrentStep(2); // Go to confirm_parent2
      }
      // If we're on parent2, go back to confirm_parent2
      else if (currentStepId === 'parent2') {
        setCurrentStep((prev) => prev - 1);
      } else {
        setCurrentStep((prev) => prev - 1);
      }
    }
  };

  const handleAddSecondParent = () => {
    setSkipParent2(false);
    setCurrentStep(3); // Go to parent2 step
  };

  const handleSkipToReview = () => {
    setSkipParent2(true);
    setFormData((prev) => ({ ...prev, parent2: {} })); // Clear parent2 data
    setCurrentStep(4); // Go to review step
  };

  const saveFamily = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      console.log('Starting family save process...', { formData, user });

      if (!user || !user.id) {
        throw new Error('User not found. Please refresh and try again.');
      }

      if (!formData.parent1.first_name?.trim()) {
        throw new Error('Parent first name is required');
      }
      if (!formData.parent1.last_name?.trim()) {
        throw new Error('Parent last name is required');
      }
      if (!formData.parent1.email?.trim()) {
        throw new Error('Parent email is required');
      }

      const parent1Data = {
        user_id: user.id,
        first_name: formData.parent1.first_name.trim(),
        last_name: formData.parent1.last_name.trim(),
        email: formData.parent1.email.trim(),
        phone: formData.parent1.phone?.trim() || '',
        employer: formData.parent1.employer?.trim() || '',
        title: formData.parent1.title?.trim() || '',
        undergraduate_colleges: Array.isArray(formData.parent1.undergraduate_colleges) ? formData.parent1.undergraduate_colleges : [],
        graduate_schools: Array.isArray(formData.parent1.graduate_schools) ? formData.parent1.graduate_schools : [],
        professional_organizations: Array.isArray(formData.parent1.professional_organizations) ? formData.parent1.professional_organizations : [],
        linkedin_url: formData.parent1.linkedin_url?.trim() || '',
        insights_and_resources: formData.parent1.insights_and_resources?.trim() || '',
        willing_to_be_contacted: Boolean(formData.parent1.willing_to_be_contacted),
        preferred_contact_methods: Array.isArray(formData.parent1.preferred_contact_methods) ? formData.parent1.preferred_contact_methods : [],
        visibility_to_members: formData.parent1.visibility_to_members || 'Village Only',
        photo_url: formData.parent1.photo_url || ''
      };

      console.log('Creating/updating parent1:', parent1Data);
      let parent1;
      if (existingFamily && existingFamily.primary_contact_parent_id) {
        try {
          parent1 = await Parent.update(existingFamily.primary_contact_parent_id, parent1Data);
        } catch (updateError) {
          // If update fails because parent doesn't exist, create new
          if (updateError.response?.status === 404 || updateError.message?.includes('not found')) {
            parent1 = await Parent.create(parent1Data);
          } else {
            throw updateError;
          }
        }
      } else {
        parent1 = await Parent.create(parent1Data);
      }
      console.log('Parent1 saved:', parent1);

      let parent2 = null;
      if (!skipParent2 && formData.parent2.first_name?.trim() && formData.parent2.last_name?.trim() && formData.parent2.email?.trim()) {
        const parent2Data = {
          first_name: formData.parent2.first_name.trim(),
          last_name: formData.parent2.last_name.trim(),
          email: formData.parent2.email.trim(),
          phone: formData.parent2.phone?.trim() || '',
          employer: formData.parent2.employer?.trim() || '',
          title: formData.parent2.title?.trim() || '',
          undergraduate_colleges: Array.isArray(formData.parent2.undergraduate_colleges) ? formData.parent2.undergraduate_colleges : [],
          graduate_schools: Array.isArray(formData.parent2.graduate_schools) ? formData.parent2.graduate_schools : [],
          professional_organizations: Array.isArray(formData.parent2.professional_organizations) ? formData.parent2.professional_organizations : [],
          linkedin_url: formData.parent2.linkedin_url?.trim() || '',
          insights_and_resources: formData.parent2.insights_and_resources?.trim() || '',
          willing_to_be_contacted: Boolean(formData.parent2.willing_to_be_contacted),
          preferred_contact_methods: Array.isArray(formData.parent2.preferred_contact_methods) ? formData.parent2.preferred_contact_methods : [],
          visibility_to_members: formData.parent2.visibility_to_members || 'Village Only',
          photo_url: formData.parent2.photo_url || ''
        };

        console.log('Creating/updating parent2:', parent2Data);
        if (existingFamily && existingFamily.secondary_contact_parent_id) {
          try {
            parent2 = await Parent.update(existingFamily.secondary_contact_parent_id, parent2Data);
          } catch (updateError) {
            // If update fails because parent doesn't exist, create new
            if (updateError.response?.status === 404 || updateError.message?.includes('not found')) {
              parent2 = await Parent.create(parent2Data);
            } else {
              throw updateError;
            }
          }
        } else {
          parent2 = await Parent.create(parent2Data);
        }
        console.log('Parent2 saved:', parent2);
      }

      const familyData = {
        family_name: formData.family.household_name?.trim() || `${parent1Data.last_name} Family`,
        primary_contact_parent_id: parent1.id,
        secondary_contact_parent_id: parent2?.id || null,
        student_ids: existingFamily?.student_ids || [],
        setup_percentage: 50,
        onboarding_completed: false
      };

      console.log('Creating/updating family:', familyData);
      let family;
      if (existingFamily) {
        family = await Family.update(existingFamily.id, familyData);
      } else {
        family = await Family.create(familyData);
      }
      console.log('Family saved:', family);

      console.log('Updating user with family_id:', family.id);
      await User.update(user.id, {
        family_id: family.id,
        user_role: 'Parent',
        first_name: parent1Data.first_name,
        last_name: parent1Data.last_name
      });
      console.log('User updated successfully');

      // Show success state with dashboard button
      setShowSuccessButton(true);

    } catch (error) {
      console.error('Detailed error saving family:', error);
      console.error('Error stack:', error.stack);
      console.error('Form data at error:', formData);
      setError(`Error: ${error.message || 'Failed to save family profile. Please try again.'}`);
      setShowSuccessButton(false);
    }

    setIsSubmitting(false);
  };

  const progress = (currentStep + 1) / STEPS.length * 100;
  const CurrentStepComponent = STEPS[currentStep].component;

  // Determine which steps to show in the progress indicator
  const visibleSteps = skipParent2 && currentStep >= 3 ?
    STEPS.filter((step) => step.id !== 'parent2') :
    STEPS;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-teal-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="tracking-tight text-2xl font-bold text-gray-900">Parent Profile</CardTitle>
                <p className="text-gray-600">
                  {existingFamily ? 'Update your family information' : 'Tell us about your family'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Step {currentStep + 1} of {visibleSteps.length}</span>
                <span>{Math.round(progress)}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            <div className="flex justify-center gap-2 mt-4 overflow-x-auto">
              {visibleSteps.map((step, index) => {
                const actualIndex = STEPS.findIndex((s) => s.id === step.id);
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs whitespace-nowrap ${actualIndex === currentStep ?
                        'bg-blue-100 text-blue-700 border border-blue-200' :
                        actualIndex < currentStep ?
                          'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-500'}`
                    }>

                    {actualIndex < currentStep && <Check className="w-3 h-3" />}
                    {step.title}
                  </div>);

              })}
            </div>
          </CardHeader>

          <CardContent className="p-8">
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {STEPS[currentStep].id === 'confirm_parent2' ? (
              <ConfirmSecondParentStep
                onAddSecondParent={handleAddSecondParent}
                onSkipToReview={handleSkipToReview}
              />
            ) : (
              <CurrentStepComponent
                data={
                  currentStep === 1 ? formData.parent1 :
                    currentStep === 3 ? formData.parent2 :
                      formData
                }
                onChange={(data) => {
                  const stepKey = currentStep === 1 ? 'parent1' :
                    currentStep === 3 ? 'parent2' :
                      'family';
                  updateFormData(stepKey, data);
                }}
                onSave={currentStep === 4 ? saveFamily : undefined}
                isSubmitting={isSubmitting}
                showSuccessButton={showSuccessButton}
              />
            )}

            {STEPS[currentStep].id !== 'confirm_parent2' && !showSuccessButton && (
              <div className="flex justify-between mt-8 pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={!canGoPrev() || isSubmitting}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                {currentStep < STEPS.length - 1 && (
                  <Button
                    onClick={handleNext}
                    disabled={!canGoNext() || isSubmitting}
                    className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function FamilyProfile() {
  return (
    <AuthGuard>
      <FamilyProfileContent />
    </AuthGuard>
  );
}
