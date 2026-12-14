'use client';

import { ExplainBox } from '@/components/enrollment';
import { AppLayout } from '@/layouts';
import { color } from '@maru/design-system';
import { Button, Text } from '@maru/ui';
import { flex } from '@maru/utils';
import styled from '@emotion/styled';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/common/constants';
import { usePageAccessGuard } from '@/hooks';
import { useSchedule } from '@/services/schedule/queries';

const Enrollment = () => {
  const schedule = useSchedule();
  usePageAccessGuard({
    period: { start: schedule.입학_등록, end: schedule.입학_등록_마감 },
    title: '입학 등록 기간이 아닙니다',
    content:
      '입학 등록 기간에만 접속이 가능합니다.\n입학 등록 기간까지 조금만 기다려 주세요.',
  });

  const router = useRouter();

  const handleMoveMainPage = () => {
    router.push(ROUTES.MAIN);
  };

  return (
    <AppLayout header footer>
      <StyledEnrollment>
        <Text fontType="H1" color={color.gray900}>
          입학 등록원 제출
        </Text>
        <ExplainBox />
        <Button size="LARGE" width="fit-content" onClick={handleMoveMainPage}>
          홈으로 돌아가기
        </Button>
      </StyledEnrollment>
    </AppLayout>
  );
};

export default Enrollment;

const StyledEnrollment = styled.div`
  ${flex({ flexDirection: 'column', justifyContent: 'space-between' })}
  width: 100%;
  height: 100%;
  margin: 0 auto;
  padding: 100px 312px 246px;
`;
