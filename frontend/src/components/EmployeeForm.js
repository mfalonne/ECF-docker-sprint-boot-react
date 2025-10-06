import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TextField, Button, Box } from '@mui/material';
import { addEmployee, getEmployeeById, updateEmployee } from '../services/employeeService';
 
const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    age: ''
  });
 
  useEffect(() => {
    if (id) {
      getEmployeeById(id).then((data) => setEmployee(data));
    }
  }, [id]);
 
  const handleChange = (e) => {
    setEmployee({ ...employee, [e.target.name]: e.target.value });
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await updateEmployee(id, employee);
      } else {
        await addEmployee(employee);
      }
      navigate('/employees');
    } catch (error) {
      console.error('Error saving employee:', error);
    }
  };
 
  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <TextField label="First Name" name="firstName" value={employee.firstName} onChange={handleChange} fullWidth margin="normal" />
      <TextField label="Last Name" name="lastName" value={employee.lastName} onChange={handleChange} fullWidth margin="normal" />
      <TextField label="Email" name="email" value={employee.email} onChange={handleChange} fullWidth margin="normal" />
      <TextField label="Department" name="department" value={employee.department} onChange={handleChange} fullWidth margin="normal" />
      <TextField label="Age" name="age" value={employee.age} onChange={handleChange} fullWidth margin="normal" />
      <Button type="submit" variant="contained" sx={{ mt: 2 }}>
        {id ? 'Update Employee' : 'Add Employee'}
      </Button>
    </Box>
  );
};
 
export default EmployeeForm;