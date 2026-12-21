import { Box, Chip, Typography } from '@mui/material';

export default function PageHeader({ title, description, badge }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
      <Box>
        <Typography variant="h4" sx={{ fontSize: { xs: 24, sm: 28 }, lineHeight: 1.2 }}>
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75, maxWidth: 760 }}>
            {description}
          </Typography>
        )}
      </Box>
      {badge && (
        <Chip
          label={badge}
          size="small"
          sx={{ bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 700, mt: 0.5 }}
        />
      )}
    </Box>
  );
}
