import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import useConversation from "../statemanage/useConversation.js";
import toast from "react-hot-toast";

function useBlockStatus() {
  const selectedConversation = useConversation((s) => s.selectedConversation);
  const blockStatus = useConversation((s) => s.blockStatus);
  const setBlockStatus = useConversation((s) => s.setBlockStatus);
  const [loading, setLoading] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!selectedConversation?._id) return;
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/user/block-status/${selectedConversation._id}`, {
        withCredentials: true,
      });
      setBlockStatus({
        iBlockedThem: !!data.iBlockedThem,
        theyBlockedMe: !!data.theyBlockedMe,
      });
    } catch (e) {
      console.error("Failed to fetch block status", e);
      setBlockStatus({ iBlockedThem: false, theyBlockedMe: false });
    } finally {
      setLoading(false);
    }
  }, [selectedConversation?._id, setBlockStatus]);

  const block = useCallback(async () => {
    if (!selectedConversation?._id) return;
    try {
      setLoading(true);
      await axios.post(`/api/user/block/${selectedConversation._id}`, {}, { withCredentials: true });
      await fetchStatus();
      toast.success("User blocked successfully");
    } catch (error) {
      console.error("Failed to block user", error);
      toast.error(error?.response?.data?.message || "Failed to block user");
    } finally {
      setLoading(false);
    }
  }, [selectedConversation?._id, fetchStatus]);

  const unblock = useCallback(async () => {
    if (!selectedConversation?._id) return;
    try {
      setLoading(true);
      console.log("Unblocking user:", selectedConversation._id);
      await axios.post(`/api/user/unblock/${selectedConversation._id}`, {}, { withCredentials: true });
      console.log("Unblock request successful, fetching status...");
      await fetchStatus();
      toast.success("User unblocked successfully");
    } catch (error) {
      console.error("Failed to unblock user", error);
      toast.error(error?.response?.data?.message || "Failed to unblock user");
    } finally {
      setLoading(false);
    }
  }, [selectedConversation?._id, fetchStatus]);

  useEffect(() => {
    // Reset and refetch when conversation changes
    setBlockStatus({ iBlockedThem: false, theyBlockedMe: false });
    fetchStatus();
  }, [selectedConversation?._id, fetchStatus, setBlockStatus]);

  return { blockStatus, loading, fetchStatus, block, unblock };
}

export default useBlockStatus;
