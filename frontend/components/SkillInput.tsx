import React, { useState, useEffect } from 'react';
import { technicalSkillSuggestions, softSkillSuggestions, industrySkillSuggestions } from '../utils/skillSuggestions';

const allSuggestions = [
  ...technicalSkillSuggestions,
  ...softSkillSuggestions,
  ...Object.values(industrySkillSuggestions).flat(),
];

interface SkillInputProps {
  onChange: (skills: { name: string; proficiency: string }[]) => void;
}

const SkillInput: React.FC<SkillInputProps> = ({ onChange }) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<{ name: string; proficiency: string }[]>([]);

  // Debounce input changes
  useEffect(() => {
    const handler = setTimeout(() => {
      if (inputValue.trim()) {
        const filtered = allSuggestions.filter((skill) =>
          skill.toLowerCase().includes(inputValue.toLowerCase())
        );
        setSuggestions(filtered);
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [inputValue]);

  const handleAddSkill = (skill: string) => {
    if (!selectedSkills.find((s) => s.name === skill)) {
      const updatedSkills = [...selectedSkills, { name: skill, proficiency: 'Intermediate' }];
      setSelectedSkills(updatedSkills);
      onChange(updatedSkills);
    }
    setInputValue('');
    setSuggestions([]);
  };

  const handleRemoveSkill = (skillName: string) => {
    const updatedSkills = selectedSkills.filter((s) => s.name !== skillName);
    setSelectedSkills(updatedSkills);
    onChange(updatedSkills);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (inputValue.trim()) {
        handleAddSkill(inputValue.trim());
      }
    }
  };

  return (
    <div className="skill-input">
      <div className="selected-skills flex flex-wrap gap-2 mb-2">
        {selectedSkills.map((skill) => (
          <div
            key={skill.name}
            className="chip bg-blue-500 text-white px-3 py-1 rounded-full flex items-center gap-2"
          >
            {skill.name}
            <button
              onClick={() => handleRemoveSkill(skill.name)}
              className="remove-btn text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a skill and press Enter or Comma"
        className="input border p-2 w-full rounded"
      />
      {suggestions.length > 0 && (
        <ul className="suggestions bg-white border rounded shadow mt-2">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion}
              onClick={() => handleAddSkill(suggestion)}
              className="suggestion-item p-2 hover:bg-gray-200 cursor-pointer"
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SkillInput;
