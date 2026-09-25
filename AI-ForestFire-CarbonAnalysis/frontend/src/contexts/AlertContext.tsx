import React, { createContext, useContext, useState } from 'react';
import { AlertNotification } from '../types';
import { mockAlerts as initialAlerts } from '../data/mockData';
import { toast } from 'sonner';

interface AlertContextType {
  alerts: AlertNotification[];
  resolveAlert: (id: string) => void;
  deleteAlert: (id: string) => void;
  markAllRead: () => void;
  unreadCount: number;
  addAlert: (alert: Omit<AlertNotification, 'id' | 'timestamp' | 'read'>) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<AlertNotification[]>(initialAlerts);

  const resolveAlert = (id: string) => {
    setAlerts(prev =>
      prev.map(a => (a.id === id ? { ...a, status: 'Resolved' as const } : a))
    );
    toast.success(`Alert ${id} marked as Resolved`, {
      description: 'Emergency response teams notified of resolution.',
    });
  };

  const deleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    toast.info(`Alert ${id} deleted`);
  };

  const markAllRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
    toast.success('All notifications marked as read');
  };

  const addAlert = (alertData: Omit<AlertNotification, 'id' | 'timestamp' | 'read'>) => {
    const newAlert: AlertNotification = {
      ...alertData,
      id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: 'Just now',
      read: false,
    };
    setAlerts(prev => [newAlert, ...prev]);
    toast.error(`FIRE ALERT: ${newAlert.title}`, {
      description: `${newAlert.location} - ${newAlert.message}`,
    });
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <AlertContext.Provider
      value={{ alerts, resolveAlert, deleteAlert, markAllRead, unreadCount, addAlert }}
    >
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within AlertProvider');
  }
  return context;
};
