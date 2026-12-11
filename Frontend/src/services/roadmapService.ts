
import api from "./api";

interface RoadmapData {
  targetRole: string;
  currentSkills: string[];
  hoursPerWeek: number;
  totalWeeks: number;
}

export const generateRoadmap = async (data: RoadmapData) => {
  const response = await api.post("/roadmaps/generate", data);
  return response.data;
};

export const getMyRoadmaps = async () => {
  const response = await api.get("/roadmaps/my");
  return response.data;
};

export const getRoadmapById = async (id: string) => {
  const response = await api.get(`/roadmaps/${id}`);
  return response.data;
};

export const deleteRoadmap = async (id: string) => {
  const response = await api.delete(`/roadmaps/${id}`);
  return response.data;
};

export const updateTaskProgress = async (
  roadmapId: string,
  taskId: string,
  completed: boolean
) => {
  const response = await api.patch(
    `/roadmaps/${roadmapId}/tasks/${taskId}`,
    { completed }
  );

  return response.data;
};