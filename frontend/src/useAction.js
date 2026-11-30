import { useState } from 'react';
import { errorText } from './api';

export default function useAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function run(action, successMessage = '') {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await action();
      setSuccess(successMessage);
      return result;
    } catch (err) {
      setError(errorText(err));
      return undefined;
    } finally {
      setLoading(false);
    }
  }

  return { run, loading, error, success };
}
