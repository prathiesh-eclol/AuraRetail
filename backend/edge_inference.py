import asyncio
import random
from typing import List
from pydantic import BaseModel

class HeatmapData(BaseModel):
    aisle_id: str
    dwell_time_seconds: float
    crowd_count: int
    inference_latency_ms: float
    hardware_accelerated: bool

class EdgeInferenceEngine:
    def __init__(self):
        self.npu_acceleration_enabled = False

    def toggle_npu(self, enabled: bool):
        """Toggle the mock hardware acceleration map directly addressing AMD Ryzen NPU execution."""
        self.npu_acceleration_enabled = enabled
        return {"status": "success", "npu_enabled": self.npu_acceleration_enabled}

    async def simulate_heatmap_inference(self) -> List[HeatmapData]:
        """Simulates operational CV inference analyzing aisle dwell times."""
        # Demonstrate performance jump with simulated CPU vs NPU latencies.
        if self.npu_acceleration_enabled:
            # NPU latencies tightly distributed around ~15ms
            latency = random.uniform(10.0, 20.0)
            await asyncio.sleep(latency / 1000.0)
        else:
            # Standard CPU execution, hovering ~200ms
            latency = random.uniform(180.0, 250.0)
            await asyncio.sleep(latency / 1000.0)

        aisles = ["Electronics", "Apparel", "Home Goods", "Fresh Produce"]
        results = []
        for aisle in aisles:
            results.append(
                HeatmapData(
                    aisle_id=aisle,
                    dwell_time_seconds=round(random.uniform(5.0, 300.0), 2),
                    crowd_count=random.randint(0, 25),
                    inference_latency_ms=round(latency, 2),
                    hardware_accelerated=self.npu_acceleration_enabled
                )
            )
        return results

edge_engine = EdgeInferenceEngine()
