import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ClientModal({ isOpen, onClose, client }) {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (client) {
      reset({
        name: client.name,
        domain: client.domain,
        'contact.email': client.contact?.email || '',
        'contact.phone': client.contact?.phone || '',
        'subscription.plan': client.subscription?.plan || 'basic',
        'settings.allowRegistration': client.settings?.allowRegistration ?? true,
        'settings.requireEmailVerification': client.settings?.requireEmailVerification ?? false,
        'settings.minBetAmount': client.settings?.minBetAmount || 10,
        'settings.maxBetAmount': client.settings?.maxBetAmount || 10000,
        'settings.currency': client.settings?.currency || 'BDT'
      });
    } else {
      reset({
        name: '',
        domain: '',
        'contact.email': '',
        'contact.phone': '',
        'subscription.plan': 'basic',
        'settings.allowRegistration': true,
        'settings.requireEmailVerification': false,
        'settings.minBetAmount': 10,
        'settings.maxBetAmount': 10000,
        'settings.currency': 'BDT'
      });
    }
  }, [client, reset]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const clientData = {
        name: data.name,
        domain: data.domain,
        contact: {
          email: data['contact.email'],
          phone: data['contact.phone']
        },
        subscription: {
          plan: data['subscription.plan']
        },
        settings: {
          allowRegistration: data['settings.allowRegistration'],
          requireEmailVerification: data['settings.requireEmailVerification'],
          minBetAmount: parseFloat(data['settings.minBetAmount']),
          maxBetAmount: parseFloat(data['settings.maxBetAmount']),
          currency: data['settings.currency']
        }
      };

      if (client) {
        await axios.put(`/super-admin/clients/${client._id}`, clientData);
        toast.success('Client updated successfully');
      } else {
        await axios.post('/super-admin/clients', clientData);
        toast.success('Client created successfully');
      }

      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {client ? 'Edit Client' : 'Create New Client'}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Name
                </label>
                <input
                  {...register('name', { required: 'Client name is required' })}
                  className="input-field"
                  placeholder="Enter client name"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-error-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Domain
                </label>
                <input
                  {...register('domain', { required: 'Domain is required' })}
                  className="input-field"
                  placeholder="example.com"
                />
                {errors.domain && (
                  <p className="mt-1 text-sm text-error-600">{errors.domain.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email
                  </label>
                  <input
                    {...register('contact.email')}
                    type="email"
                    className="input-field"
                    placeholder="contact@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    {...register('contact.phone')}
                    className="input-field"
                    placeholder="+880..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subscription Plan
                </label>
                <select
                  {...register('subscription.plan')}
                  className="input-field"
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Bet Amount
                  </label>
                  <input
                    {...register('settings.minBetAmount')}
                    type="number"
                    min="1"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Bet Amount
                  </label>
                  <input
                    {...register('settings.maxBetAmount')}
                    type="number"
                    min="1"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    {...register('settings.allowRegistration')}
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Allow user registration
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    {...register('settings.requireEmailVerification')}
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Require email verification
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : (client ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}