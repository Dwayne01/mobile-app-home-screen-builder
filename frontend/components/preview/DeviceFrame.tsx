"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import TabletIcon from "@mui/icons-material/Tablet";
import { ConfigPreview } from "./ConfigPreview";
import type { HomeConfig } from "@/lib/config-schema";

const DEVICES = [
  { label: "Mobile", icon: <SmartphoneIcon fontSize="small" />, width: 280, height: 500 },
  { label: "Tablet", icon: <TabletIcon fontSize="small" />, width: 450, height: 600 },
] as const;

interface DeviceFrameProps {
  config: HomeConfig;
  /** Override the frame height (default per device) */
  maxHeight?: number;
}

export function DeviceFrame({ config, maxHeight }: DeviceFrameProps) {
  const [tab, setTab] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  const device = DEVICES[tab];
  const frameWidth = device.width + 16; // +16 for border
  const frameHeight = (maxHeight ?? device.height) + 16;

  const updateScale = useCallback(() => {
    if (!containerRef.current) return;
    const available = containerRef.current.clientWidth;
    setScale(available >= frameWidth ? 1 : available / frameWidth);
  }, [frameWidth]);

  useEffect(() => {
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [updateScale]);

  const innerHeight = (maxHeight ?? device.height);

  return (
    <Box ref={containerRef} className="flex flex-col items-center gap-3 w-full">
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        aria-label="Device size"
        sx={{ minHeight: 36 }}
      >
        {DEVICES.map((d) => (
          <Tab
            key={d.label}
            icon={d.icon}
            label={d.label}
            iconPosition="start"
            sx={{ minHeight: 36, textTransform: "none", py: 0.5 }}
          />
        ))}
      </Tabs>

      {/* Scaled wrapper: reserves exact scaled height so parent doesn't overflow */}
      <Box sx={{ width: "100%", height: frameHeight * scale, display: "flex", justifyContent: "center" }}>
        <Box
          className="rounded-3xl overflow-hidden border-8 border-gray-800 shadow-xl bg-white"
          sx={{
            width: frameWidth,
            transformOrigin: "top center",
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transition: "transform 0.3s ease",
          }}
        >
          <Box
            className="rounded-b-2xl overflow-hidden bg-white"
            sx={{
              width: device.width,
              height: innerHeight,
              overflowY: "auto",
            }}
          >
            <ConfigPreview config={config} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
