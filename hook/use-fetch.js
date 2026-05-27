import { useState } from "react";
import { toast } from "sonner";

const useFetch = (cb) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async (...args) => {
    setError(null);
    setLoading(true);
    try {
      const response = await cb(...args);
      setData(response);
      setError(null);
    } catch (error) {
      toast.error(error.message);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fetchData, setData };
};
export default useFetch;
