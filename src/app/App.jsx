import { Navigate, Route, Routes } from 'react-router-dom';

import AdminAccess from '@/pages/Admin/AdminAccess';
import { Dashboard } from '@/pages/Dashboard';
import { PlayerForm } from '@/pages/PlayerForm';
import { Players } from '@/pages/Players';
import { Tournaments } from '@/pages/Tournaments';
import { Account } from '../pages/Account';
import { Login, Register } from '../pages/Auth';
import { Club } from '../pages/Club';
import { ClubAddPage } from '../pages/ClubAdd';
import { ClubEditPage } from '../pages/ClubEdit';
import { Clubs } from '../pages/Clubs';
import GroupsPage from '../pages/Groups/GroupsPage';
import { TournamentForm } from '../pages/TournamentForm';
import TournamentPage from '../pages/TournamentPage';
import { TournamentParticipants } from '../pages/TournamentParticipants';
import { TournamentPlayoff } from '../pages/TournamentPlayOff';
import AuthLayout from './layouts/AuthLayout';
import ClubLayout from './layouts/ClubLayout';
import MainLayout from './layouts/MainLayout';

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminAccess />} />
      <Route
        path="/admin/tournaments/add"
        element={
          <AdminAccess>
            <TournamentForm returnTo="/admin?section=tournaments" />
          </AdminAccess>
        }
      />
      <Route
        path="/admin/tournaments/:id/edit"
        element={
          <AdminAccess>
            <TournamentForm returnTo="/admin?section=tournaments" />
          </AdminAccess>
        }
      />
      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<Register />} />
      </Route>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/account" element={<Account />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clubs" element={<Clubs />} />
        <Route path="/club" element={<ClubLayout />}>
          <Route path=":id" element={<Club />} />
          <Route path="add" element={<ClubAddPage />} />
          <Route path="edit/:id" element={<ClubEditPage />} />
        </Route>
        <Route path="/tournaments" element={<Tournaments />} />
        <Route path="/tournaments/add" element={<TournamentForm />} />
        <Route path="/tournaments/:id/edit" element={<TournamentForm />} />
        <Route path="/tournaments/:id/*" element={<TournamentPage />} />
        <Route path="/tournaments/:id/groups" element={<GroupsPage />} />
        <Route
          path="/tournaments/:id/participants"
          element={<TournamentParticipants />}
        />
        <Route
          path="/tournaments/:id/playoff"
          element={<TournamentPlayoff />}
        />
        <Route path="/players" element={<Players />} />
        <Route path="/players/add" element={<PlayerForm />} />
        <Route path="/players/:id" element={<PlayerForm />} />
      </Route>
    </Routes>
  );
}

export default App;
