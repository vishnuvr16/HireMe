import React from 'react';
import { Globe, Layers, Sliders, HelpCircle, Check } from 'lucide-react';

const ProgressBar = ({ currentStep = 2 }) => {
  // Calculate progress percentage based on current step
  const calculateProgress = () => {
    const totalSteps = 4;
    return ((currentStep - 1) / (totalSteps - 1)) * 100;
  };

  const steps = [
    {
      id: 1,
      icon: Globe,
      title: "Domain",
      subtitle: "Select category",
      link: "select-domain.php"
    },
    {
      id: 2,
      icon: Layers,
      title: "Field",
      subtitle: "Choose specialty",
      link: "#"
    },
    {
      id: 3,
      icon: Sliders,
      title: "Difficulty",
      subtitle: "Set challenge level",
      link: "#"
    },
    {
      id: 4,
      icon: HelpCircle,
      title: "Quiz",
      subtitle: "Take the test",
      link: "#"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto relative px-4 py-6">
      {/* Progress Line */}
      <div className="absolute top-[35px] left-[50px] right-[50px] h-[6px] bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg ">
        <div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md transition-all duration-600 ease-in-out"
          style={{ width: `${calculateProgress()}%` }}
        ></div>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-between relative">
        {steps.map((step) => {
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          
          return (
            <div key={step.id} className="flex flex-col items-center relative flex-1 max-w-[150px]">
              {step.link && step.id !== currentStep ? (
                <a href={step.link} className="block">
                  <StepIcon 
                    Icon={step.icon} 
                    isActive={isActive} 
                    isCompleted={isCompleted} 
                  />
                </a>
              ) : (
                <StepIcon 
                  Icon={step.icon} 
                  isActive={isActive} 
                  isCompleted={isCompleted} 
                />
              )}
              
              <div className={`text-center transition-all duration-300 ease-in-out transform
                ${isActive ? 'opacity-100 -translate-y-1' : 'opacity-70 translate-y-0'}`}>
                <div className={`font-semibold text-base mb-1 
                  ${isActive ? 'text-blue-500' : 'text-gray-700'}`}>
                  {step.title}
                </div>
                <div className="text-xs text-gray-500 max-w-[120px]">
                  {step.subtitle}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StepIcon = ({ Icon, isActive, isCompleted }) => {
  return (
    <div className={`w-[50px] h-[50px] rounded-full bg-white flex justify-center items-center mb-4 relative 
      border-3 transition-all duration-500 ease-in-out transform
      ${isActive ? 'border-blue-500 scale-110 text-blue-500 shadow-lg' : 'border-gray-200 text-gray-400 shadow'}
      ${isCompleted ? 'border-blue-500' : ''}
      hover:scale-105 hover:shadow-xl`}>
      <Icon className="w-6 h-6" />
      
      {isCompleted && (
        <div className="absolute w-full h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 
          flex justify-center items-center text-white opacity-100 scale-100 transition-all duration-500 
          ease-out">
          <Check className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default ProgressBar;