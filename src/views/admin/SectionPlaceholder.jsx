import React from "react";
import { Box, Heading, Text, useColorModeValue } from "@chakra-ui/react";

function SectionPlaceholder({ title }) {
  const textColor = useColorModeValue("navy.700", "white");
  const secondaryTextColor = useColorModeValue(
    "secondaryGray.600",
    "secondaryGray.400"
  );

  return (
    <Box>
      <Heading size='lg' color={textColor} mb='8px'>
        {title}
      </Heading>
      <Text color={secondaryTextColor}>
        Seccion en construccion.
      </Text>
    </Box>
  );
}

export default SectionPlaceholder;
