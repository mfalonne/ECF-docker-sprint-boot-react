// frontend/src/components/EmployeeList.js
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAllEmployees, deleteEmployee } from '../services/employeeService'; // Assurez-vous que le chemin est correct

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TablePagination,
  TextField,
  Box,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';

const EmployeeList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [loading, setLoading] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [deleteError, setDeleteError] = useState(null); // État pour gérer les erreurs de suppression

  // 1. Vérification de la connexion (Route Protection)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Si l'utilisateur n'est pas connecté, l'avertir et le rediriger vers la page de connexion
      setShowSnackbar(true);
    } else {
      setIsLoggedIn(true);
    }
  }, [navigate]);

  // 2. Récupération des employés si l'utilisateur est connecté
  useEffect(() => {
    if (isLoggedIn) {
      const fetchEmployees = async () => {
        setLoading(true);
        try {
          // Utilisation du service API corrigé (devrait fonctionner avec Nginx)
          const data = await getAllEmployees();
          setEmployees(data);
        } catch (error) {
          console.error('Error fetching employees:', error);
          // Gérer le cas où l'API est injoignable (ex: backend down)
          alert("Erreur: Impossible de joindre le serveur API.");
        }
        setLoading(false);
      };
      fetchEmployees();
    }
  }, [isLoggedIn]);

  // 3. Logique de suppression
  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet employé ?")) {
      setDeletingEmployeeId(id);
      setDeleteError(null);
      try {
        await deleteEmployee(id);
        // Mise à jour de l'état local pour rafraîchir le tableau
        setEmployees(prev => prev.filter(emp => emp.id !== id));
      } catch (error) {
        console.error('Error deleting employee:', error);
        setDeleteError("Échec de la suppression de l'employé.");
      }
      setDeletingEmployeeId(null);
    }
  };

  // 4. Gestion des événements de tableau (recherche/pagination)
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 5. Logique de filtrage (sensible à la casse)
  const filteredEmployees = employees.filter(
    emp =>
      emp.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 6. Gestion du Snackbar et de la redirection Login
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setShowSnackbar(false);
    // Redirige vers la page de login après la fermeture du snackbar
    navigate('/login', { replace: true }); 
  };

  const handleLoginRedirect = () => {
    navigate('/login');
  };

  // Affichage du chargement
  if (loading && !deletingEmployeeId) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '80vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Affichage de la liste des employés
  return (
    <Box>
      {/* Snackbar pour l'erreur de suppression */}
      {deleteError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {deleteError}
        </Alert>
      )}

      {/* Snackbar pour l'avertissement de connexion */}
      <Snackbar
        open={showSnackbar}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ mt: 9 }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="warning"
          sx={{ width: '100%' }}
        >
          Vous devez être connecté pour accéder à la liste des employés.
          <span
            onClick={handleLoginRedirect}
            style={{
              color: '#3f51b5',
              textDecoration: 'underline',
              cursor: 'pointer',
              transition: 'color 0.1s',
            }}
            onMouseEnter={(e) => (e.target.style.color = '#f57c00')}
            onMouseLeave={(e) => (e.target.style.color = '#3f51b5')}
          >
            {' '}
            Se connecter
          </span>
        </Alert>
      </Snackbar>

      <h2>Employees</h2>
      <Button
        variant="contained"
        component={Link}
        to="/add-employee"
        sx={{ marginBottom: '1rem' }}
      >
        ADD EMPLOYEE
      </Button>
      <TextField
        label="Search by name or email"
        variant="outlined"
        value={searchTerm}
        onChange={handleSearchChange}
        sx={{ marginBottom: '1rem', width: '100%' }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>First Name</TableCell>
              <TableCell>Last Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Age</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredEmployees.length === 0 ? (
                <TableRow>
                    {/* Le colSpan doit correspondre au nombre total de colonnes (6) */}
                    <TableCell colSpan={6} align="center">
                        {searchTerm ? "Aucun employé trouvé pour cette recherche." : "Aucun employé dans la base de données."}
                    </TableCell>
                </TableRow>
            ) : (
                filteredEmployees
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map(emp => (
                    <TableRow key={emp.id}>
                      <TableCell>{emp.firstName}</TableCell>
                      <TableCell>{emp.lastName}</TableCell>
                      <TableCell>{emp.email}</TableCell>
                      {/* Le nom du champ 'departmentName' est conservé selon votre code précédent */}
                      <TableCell>{emp.departmentName || '-'}</TableCell> 
                      <TableCell>{emp.age}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          component={Link}
                          to={`/edit-employee/${emp.id}`}
                          sx={{ marginRight: '0.5rem', marginBottom: '0.25rem' }}
                        >
                          EDIT
                        </Button>
                        <Button
                          variant="contained"
                          color="secondary"
                          onClick={() => handleDelete(emp.id)}
                          disabled={deletingEmployeeId === emp.id}
                          startIcon={deletingEmployeeId === emp.id ? <CircularProgress size={20} /> : null}
                          sx={{ marginBottom: '0.25rem' }}
                        >
                          {deletingEmployeeId === emp.id ? 'Deleting...' : 'DELETE'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredEmployees.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
  );
};

export default EmployeeList;