"use client";

import { useState, useCallback } from "react";
import {
  Button,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBuilder } from "@/contexts/BuilderContext";
import { createCarouselImage } from "@/lib/config-schema";
import type { CarouselImage } from "@/lib/config-schema";

const ASPECT_OPTIONS = [
  { value: "portrait" as const, label: "Portrait" },
  { value: "landscape" as const, label: "Landscape" },
  { value: "square" as const, label: "Square" },
];

function SortableImageRow({
  image,
  index,
  onUpdate,
  onConfirmRemove,
}: {
  image: CarouselImage;
  index: number;
  onUpdate: (img: CarouselImage) => void;
  onConfirmRemove: () => void;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: image.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleDeleteClick = () => setShowConfirm(true);
  const handleConfirm = () => {
    onConfirmRemove();
    setShowConfirm(false);
  };

  return (
    <Card
      ref={setNodeRef}
      variant="outlined"
      className="mb-2"
      style={style}
      sx={{
        borderColor: isDragging ? "primary.main" : undefined,
        borderWidth: isDragging ? 2 : 1,
      }}
    >
      <CardContent className="flex flex-col gap-2">
        <Box className="flex items-center gap-1">
          <IconButton
            size="small"
            ref={setActivatorNodeRef}
            {...listeners}
            {...attributes}
            sx={{ cursor: "grab", touchAction: "none", minWidth: 44, minHeight: 44, "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 } }}
            aria-label={`Drag to reorder image ${index + 1}`}
            aria-roledescription="sortable"
          >
            <DragIndicatorIcon />
          </IconButton>
          <Typography variant="body2" color="text.secondary" className="flex-1">
            Image {index + 1}
          </Typography>
          <IconButton
            size="small"
            color="error"
            onClick={handleDeleteClick}
            aria-label={`Remove image ${index + 1}`}
            sx={{ minWidth: 44, minHeight: 44 }}
          >
            <DeleteOutlineIcon />
          </IconButton>
        </Box>
        <Dialog
          open={showConfirm}
          onClose={() => setShowConfirm(false)}
          aria-labelledby="delete-image-dialog-title"
          aria-describedby="delete-image-dialog-description"
        >
          <DialogTitle id="delete-image-dialog-title">
            Remove this image?
          </DialogTitle>
          <DialogContent id="delete-image-dialog-description">
            This image will be removed from the carousel. You can add it again
            later.
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirm(false)}>Cancel</Button>
            <Button onClick={handleConfirm} color="error" variant="contained">
              Remove
            </Button>
          </DialogActions>
        </Dialog>
        <TextField
          fullWidth
          size="small"
          label="Image URL"
          value={image.url}
          onChange={(e) => onUpdate({ ...image, url: e.target.value })}
          inputProps={{ "aria-label": "Image URL" }}
        />
        <FormControl size="small" fullWidth>
          <InputLabel>Aspect ratio</InputLabel>
          <Select
            value={image.aspectRatio}
            label="Aspect ratio"
            onChange={(e) =>
              onUpdate({
                ...image,
                aspectRatio: e.target
                  .value as "portrait" | "landscape" | "square",
              })
            }
            aria-label="Image aspect ratio"
          >
            {ASPECT_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </CardContent>
    </Card>
  );
}

export function CarouselEditor() {
  const { draftConfig, updateDraft } = useBuilder();
  const images = draftConfig.carousel.images;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = images.findIndex((i) => i.id === active.id);
      const newIndex = images.findIndex((i) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      const reordered = arrayMove(images, oldIndex, newIndex);
      updateDraft((prev) => ({
        ...prev,
        carousel: { ...prev.carousel, images: reordered },
      }));
    },
    [images, updateDraft]
  );

  const updateImage = (index: number, img: CarouselImage) => {
    updateDraft((prev) => {
      const next = [...prev.carousel.images];
      next[index] = img;
      return { ...prev, carousel: { ...prev.carousel, images: next } };
    });
  };

  const removeImage = (index: number) => {
    updateDraft((prev) => {
      const next = prev.carousel.images.filter((_, i) => i !== index);
      return { ...prev, carousel: { ...prev.carousel, images: next } };
    });
  };

  const addImage = () => {
    updateDraft((prev) => ({
      ...prev,
      carousel: {
        ...prev.carousel,
        images: [...prev.carousel.images, createCarouselImage()],
      },
    }));
  };

  return (
    <Box>
      <Box className="flex items-center justify-between mb-2">
        <Typography variant="subtitle1" fontWeight={600}>
          Image Carousel
        </Typography>
        <Button
          startIcon={<AddPhotoAlternateIcon />}
          variant="outlined"
          size="small"
          onClick={addImage}
          aria-label="Add image"
        >
          Add image
        </Button>
      </Box>
      {images.length === 0 ? (
        <Card variant="outlined">
          <CardContent>
            <Typography color="text.secondary" variant="body2">
              No images yet. Add an image to get started.
            </Typography>
            <Button
              startIcon={<AddPhotoAlternateIcon />}
              onClick={addImage}
              sx={{ mt: 1 }}
              aria-label="Add first image"
            >
              Add image
            </Button>
          </CardContent>
        </Card>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={images.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {images.map((image, index) => (
              <SortableImageRow
                key={image.id}
                image={image}
                index={index}
                onUpdate={(img) => updateImage(index, img)}
                onConfirmRemove={() => removeImage(index)}
              />
            ))}
          </SortableContext>
        </DndContext>
      )}
    </Box>
  );
}
