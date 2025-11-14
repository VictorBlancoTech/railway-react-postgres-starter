import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, TrendingUp, DollarSign, Activity } from 'lucide-react';

interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  subscription_tier: 'free' | 'pro' | 'enterprise';
  subscription_status: 'active' | 'inactive' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export default function AdminDashboard() {
  const { user, token } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    proUsers: 0,
    enterpriseUsers: 0,
    revenue: 0
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
        calculateStats(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (usersData: User[]) => {
    const stats = {
      totalUsers: usersData.length,
      activeUsers: usersData.filter(u => u.subscription_status === 'active').length,
      proUsers: usersData.filter(u => u.subscription_tier === 'pro').length,
      enterpriseUsers: usersData.filter(u => u.subscription_tier === 'enterprise').length,
      revenue: usersData.filter(u => u.subscription_tier !== 'free').length * 29 // Assuming $29 average
    };
    setStats(stats);
  };

  const updateSubscription = async (userId: number, tier: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/subscription`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ tier, status }),
      });

      if (response.ok) {
        fetchUsers(); // Refresh users list
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-red-600">Acceso Denegado</h2>
        <p className="text-muted-foreground">No tienes permisos de administrador.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Panel de Administración</h1>
        <p className="text-purple-100">Gestiona usuarios y suscripciones</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Plan Pro</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.proUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Estimados</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">${stats.revenue}</div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Usuarios</CardTitle>
          <CardDescription>
            Administrar suscripciones y planes de usuarios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Nombre</th>
                  <th className="text-left p-2">Email</th>
                  <th className="text-left p-2">Rol</th>
                  <th className="text-left p-2">Plan</th>
                  <th className="text-left p-2">Estado</th>
                  <th className="text-left p-2">Fecha Registro</th>
                  <th className="text-left p-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userItem) => (
                  <tr key={userItem.id} className="border-b">
                    <td className="p-2 font-medium">{userItem.name}</td>
                    <td className="p-2 text-muted-foreground">{userItem.email}</td>
                    <td className="p-2">
                      <Badge variant={userItem.role === 'admin' ? 'default' : 'secondary'}>
                        {userItem.role}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Badge 
                        variant={
                          userItem.subscription_tier === 'enterprise' ? 'default' :
                          userItem.subscription_tier === 'pro' ? 'secondary' : 'outline'
                        }
                      >
                        {userItem.subscription_tier}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Badge 
                        variant={
                          userItem.subscription_status === 'active' ? 'default' :
                          userItem.subscription_status === 'cancelled' ? 'destructive' : 'secondary'
                        }
                      >
                        {userItem.subscription_status}
                      </Badge>
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {new Date(userItem.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-2">
                      <div className="flex space-x-2">
                        <Select
                          value={userItem.subscription_tier}
                          onValueChange={(value) => updateSubscription(userItem.id, value, userItem.subscription_status)}
                        >
                          <SelectTrigger className="w-20 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Free</SelectItem>
                            <SelectItem value="pro">Pro</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        <Select
                          value={userItem.subscription_status}
                          onValueChange={(value) => updateSubscription(userItem.id, userItem.subscription_tier, value)}
                        >
                          <SelectTrigger className="w-20 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}