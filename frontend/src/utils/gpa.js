// Calculate grade based on marks
export const calculateGrade = (marks) => {
  if (marks >= 90) return 'S';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  if (marks >= 40) return 'E';
  return 'F';
};

// Calculate GPA from grade
export const calculateGPA = (grade) => {
  const gradePoints = {
    'S': 10, 'A': 9, 'B': 8, 'C': 7, 'D': 6, 'E': 5, 'F': 0
  };
  return gradePoints[grade] || 0;
};

// Check eligibility based on attendance and marks
export const checkEligibility = (attendance, marks) => {
  const grade = calculateGrade(marks);
  return attendance >= 75 && grade !== 'F';
};

// Calculate semester GPA
export const calculateSemesterGPA = (records, nptelBonus = false) => {
  if (!records || records.length === 0) return 0;
  
  let totalCredits = 0;
  let weightedSum = 0;
  
  records.forEach(record => {
    const grade = calculateGrade(record.marks);
    let gpa = calculateGPA(grade);
    
    // Apply NPTEL bonus
    if (nptelBonus && record.subjectName?.toLowerCase().includes('nptel') && record.marks > 90) {
      gpa = Math.min(10, gpa + 0.2);
    }
    
    weightedSum += gpa * 3;
    totalCredits += 3;
  });
  
  return totalCredits > 0 ? weightedSum / totalCredits : 0;
};